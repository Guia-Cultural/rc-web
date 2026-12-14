import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import ExploreCatalog from "../../features/explorar/ExploreCatalog";
import ExploreFilterBar from "../../features/explorar/ExploreFilterBar";
import ExploreHero from "../../features/explorar/ExploreHero";
import ExploreMarquee from "../../features/explorar/ExploreMarquee";
import ExplorePlaceModal from "../../features/explorar/ExplorePlaceModal";
import "../../features/explorar/explorar.css";
import { categoriesService } from "../../services/categoriesService";
import { favoritesService } from "../../services/favoritesService";
import { placesService } from "../../services/placesService";

const PAGE_SIZE = 12;
const EXPLORE_STATE_KEY = "rc_explorar_state";
const EMPTY_FILTERS = { q: "", catId: "", city: "", state: "", price: "" };
const DEFAULT_SORT = "nota";
const VALID_SORTS = ["nota", "az", "free"];
const VALID_PRICES = ["GRATUITO", "BARATO", "MODERADO", "CARO"];

function readSavedExploreState() {
  try {
    const raw = sessionStorage.getItem(EXPLORE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

// URL compartilhável: /explorar?categoria=3&estado=PE&cidade=Recife&preco=GRATUITO&q=museu&ordem=az&pagina=2
// (pagina é 1-based na URL; parâmetros omitidos usam o padrão).
function parseExploreParams(searchParams) {
  const catId = searchParams.get("categoria") || "";
  const price = (searchParams.get("preco") || "").toUpperCase();
  const sort = searchParams.get("ordem") || "";
  const pageNumber = Number.parseInt(searchParams.get("pagina") || "", 10);
  return {
    filters: {
      q: searchParams.get("q") || "",
      catId: /^\d+$/.test(catId) ? catId : "",
      city: searchParams.get("cidade") || "",
      state: (searchParams.get("estado") || "").toUpperCase().slice(0, 2),
      price: VALID_PRICES.includes(price) ? price : "",
    },
    page: Number.isInteger(pageNumber) && pageNumber > 1 ? pageNumber - 1 : 0,
    sortBy: VALID_SORTS.includes(sort) ? sort : DEFAULT_SORT,
  };
}

function buildExploreParams(filters, page, sortBy) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.catId) params.set("categoria", String(filters.catId));
  if (filters.state) params.set("estado", filters.state);
  if (filters.city) params.set("cidade", filters.city);
  if (filters.price) params.set("preco", filters.price);
  if (sortBy && sortBy !== DEFAULT_SORT) params.set("ordem", sortBy);
  if (page > 0) params.set("pagina", String(page + 1));
  return params.toString();
}

// Estado inicial: a URL prevalece; sem parâmetros, restaura o que foi salvo na sessão (voltar da página do local).
function readInitialExploreState(searchParams) {
  if (searchParams.toString()) return parseExploreParams(searchParams);
  const saved = readSavedExploreState();
  return {
    filters: { ...EMPTY_FILTERS, ...(saved?.filters || {}) },
    page: Number.isInteger(saved?.page) && saved.page >= 0 ? saved.page : 0,
    sortBy: VALID_SORTS.includes(saved?.sortBy) ? saved.sortBy : DEFAULT_SORT,
  };
}

export default function Explorar() {
  const { isAuthenticated, user } = useAuth();
  const { openModal } = useModal();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [places, setPlaces] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    number: 0,
    totalPages: 0,
    totalElements: 0,
    first: true,
    last: true,
  });
  const [categories, setCategories] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const activeFavoriteIds = isAuthenticated ? favoriteIds : [];

  const [initialState] = useState(() => readInitialExploreState(searchParams));
  const [filters, setFilters] = useState(initialState.filters);
  const [page, setPage] = useState(initialState.page);
  const [sortBy, setSortBy] = useState(initialState.sortBy);

  // Filtros, página e ordenação ficam na URL (replace: não polui o histórico) e na sessão (fallback).
  const urlString = searchParams.toString();
  const stateString = buildExploreParams(filters, page, sortBy);
  const lastUrlRef = useRef(urlString); // última URL observada
  const pendingWritesRef = useRef([]); // URLs gravadas por esta página que ainda não voltaram do roteador

  // URL -> estado: só quando a URL mudou por fora (link da Home, menu, voltar/avançar).
  // A URL é um sistema externo; as gravações da própria página (pendingWrites) são ignoradas.
  useEffect(() => {
    if (urlString === lastUrlRef.current) return;
    lastUrlRef.current = urlString;
    const ownWriteIndex = pendingWritesRef.current.indexOf(urlString);
    if (ownWriteIndex !== -1) {
      pendingWritesRef.current.splice(0, ownWriteIndex + 1);
      return;
    }
    pendingWritesRef.current = [];
    const next = parseExploreParams(new URLSearchParams(urlString));
    setFilters(next.filters);
    setPage(next.page);
    setSortBy(next.sortBy);
  }, [urlString]);

  // Estado -> URL (replace: não polui o histórico) e sessão
  useEffect(() => {
    const currentUrl = pendingWritesRef.current.at(-1) ?? lastUrlRef.current;
    if (stateString !== currentUrl) {
      pendingWritesRef.current.push(stateString);
      setSearchParams(new URLSearchParams(stateString), { replace: true });
    }
    try {
      sessionStorage.setItem(EXPLORE_STATE_KEY, JSON.stringify({ filters, page, sortBy }));
    } catch {
      // ignora erro de armazenamento
    }
  }, [stateString, filters, page, sortBy, setSearchParams]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [toast, setToast] = useState("");

  // Cancela a consulta anterior e evita que sua resposta sobrescreva a atual
  const requestIdRef = useRef(0);
  const abortRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  useEffect(() => {
    categoriesService
      .getAll()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    favoritesService
      .getMyFavorites()
      .then((favs) => setFavoriteIds(Array.isArray(favs) ? favs.map((f) => f.locId) : []))
      .catch(() => setFavoriteIds([]));
  }, [isAuthenticated]);

  const fetchPagedPlaces = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");
    try {
      const response = await placesService.getPagedPlaces(
        {
          q: filters.q || undefined,
          catId: filters.catId || undefined,
          city: filters.city || undefined,
          state: filters.state || undefined,
          price: filters.price || undefined,
          sort: sortBy,
          page,
          size: PAGE_SIZE,
        },
        { signal: controller.signal }
      );
      if (requestId !== requestIdRef.current) return;

      const content = Array.isArray(response?.content) ? response.content : [];
      setPlaces(content);
      setPageInfo({
        number: Number(response?.number ?? page),
        totalPages: Number(response?.totalPages ?? 1),
        totalElements: Number(response?.totalElements ?? content.length),
        first: Boolean(response?.first ?? page === 0),
        last: Boolean(response?.last ?? true),
      });
    } catch (err) {
      if (err?.name === "AbortError" || requestId !== requestIdRef.current) return;
      setError(err.message || "Não foi possível carregar os locais culturais.");
      setPlaces([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filters, page, sortBy]);

  useEffect(() => {
    const timer = window.setTimeout(fetchPagedPlaces, 180);
    return () => window.clearTimeout(timer);
  }, [fetchPagedPlaces]);

  // Ao sair da página, cancela a consulta em andamento
  useEffect(() => () => abortRef.current?.abort(), []);

  const hasActiveFilters = Boolean(
    filters.q || filters.catId || filters.city || filters.state || filters.price
  );

  const handleFilterChange = (key, value) => {
    setPage(0);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setPage(0);
    setFilters(EMPTY_FILTERS);
    try {
      sessionStorage.removeItem(EXPLORE_STATE_KEY);
    } catch {
      // ignora erro de armazenamento
    }
  };

  const handleToggleFavorite = async (placeId) => {
    if (!isAuthenticated) {
      openModal("entrar");
      return;
    }
    try {
      if (favoriteIds.includes(placeId)) {
        await favoritesService.removeByPlace(placeId);
        setFavoriteIds((prev) => prev.filter((id) => id !== placeId));
        showToast("Removido dos favoritos.");
      } else {
        await favoritesService.add(placeId);
        setFavoriteIds((prev) => [...prev, placeId]);
        showToast("Salvo nos favoritos!");
      }
    } catch (err) {
      showToast(err.message || "Não foi possível atualizar favoritos.");
    }
  };

  const handleOpenFull = (placeId) => {
    setSelectedPlace(null);
    navigate(`/local/${placeId}`);
  };

  return (
    <main className="explorar-page">
      <ExploreHero
        q={filters.q}
        state={filters.state}
        onQueryChange={(val) => handleFilterChange("q", val)}
        onStateChange={(val) => handleFilterChange("state", val)}
        onSearchSubmit={(e) => {
          e.preventDefault();
          document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <ExploreMarquee categories={categories} />

      <ExploreFilterBar
        filters={filters}
        sortBy={sortBy}
        categories={categories}
        hasActiveFilters={hasActiveFilters}
        onFilterChange={handleFilterChange}
        onSortChange={(value) => { setPage(0); setSortBy(value); }}
        onClearFilters={clearFilters}
      />

      <ExploreCatalog
        places={places}
        pageInfo={pageInfo}
        loading={loading}
        error={error}
        favoriteIds={activeFavoriteIds}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
        }}
        onRetry={fetchPagedPlaces}
        onClearFilters={clearFilters}
        onToggleFavorite={handleToggleFavorite}
        onInspect={setSelectedPlace}
      />

      <ExplorePlaceModal
        key={selectedPlace?.id || "closed"}
        place={selectedPlace}
        isFav={selectedPlace ? activeFavoriteIds.includes(selectedPlace.id) : false}
        isAuthenticated={isAuthenticated}
        currentUserId={user?.id ?? null}
        onClose={() => setSelectedPlace(null)}
        onToggleFavorite={handleToggleFavorite}
        onOpenFull={handleOpenFull}
        onOpenAuth={() => openModal("entrar")}
        onNotify={showToast}
      />

      <div id="gtoast" className={`exp-toast ${toast ? "on" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </main>
  );
}
