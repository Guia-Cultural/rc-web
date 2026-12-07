import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import ExploreCatalog from "../../features/explorar/ExploreCatalog";
import ExploreFilterBar from "../../features/explorar/ExploreFilterBar";
import ExploreHero from "../../features/explorar/ExploreHero";
import ExploreMarquee from "../../features/explorar/ExploreMarquee";
import ExplorePlaceModal from "../../features/explorar/ExplorePlaceModal";
import { sortExplorarPlaces } from "../../features/explorar/exploreHelpers";
import "../../features/explorar/explorar.css";
import { categoriesService } from "../../services/categoriesService";
import { favoritesService } from "../../services/favoritesService";
import { placesService } from "../../services/placesService";

const PAGE_SIZE = 12;
const EXPLORE_STATE_KEY = "rc_explorar_state";
const EMPTY_FILTERS = { q: "", catId: "", city: "", state: "", price: "" };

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

export default function Explorar() {
  const { isAuthenticated, user } = useAuth();
  const { openModal } = useModal();
  const navigate = useNavigate();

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

  const [initialSaved] = useState(() => readSavedExploreState());
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    ...(initialSaved?.filters || {}),
  }));
  const [page, setPage] = useState(() => (Number.isInteger(initialSaved?.page) && initialSaved.page >= 0 ? initialSaved.page : 0));
  const [sortBy, setSortBy] = useState(() => initialSaved?.sortBy || "nota");
  const [showAllGrid, setShowAllGrid] = useState(() => Boolean(initialSaved?.showAllGrid));

  useEffect(() => {
    try {
      sessionStorage.setItem(EXPLORE_STATE_KEY, JSON.stringify({ filters, page, sortBy, showAllGrid }));
    } catch {
      // ignora erro de armazenamento
    }
  }, [filters, page, sortBy, showAllGrid]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [toast, setToast] = useState("");

  // Evita que a resposta de um filtro anterior sobrescreva a consulta atual
  const requestIdRef = useRef(0);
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
    setLoading(true);
    setError("");
    try {
      const response = await placesService.getPagedPlaces({
        q: filters.q || undefined,
        catId: filters.catId || undefined,
        city: filters.city || undefined,
        state: filters.state || undefined,
        price: filters.price || undefined,
        page,
        size: PAGE_SIZE,
      });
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
      if (requestId !== requestIdRef.current) return;
      setError(err.message || "Não foi possível carregar os locais culturais.");
      setPlaces([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filters, page]);

  useEffect(() => {
    const timer = window.setTimeout(fetchPagedPlaces, 180);
    return () => window.clearTimeout(timer);
  }, [fetchPagedPlaces]);

  const sortedPlaces = useMemo(() => sortExplorarPlaces(places, sortBy), [places, sortBy]);

  const hasActiveFilters = Boolean(
    filters.q || filters.catId || filters.city || filters.state || filters.price
  );

  const handleFilterChange = (key, value) => {
    setPage(0);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setPage(0);
    setShowAllGrid(false);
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
        totalPages={pageInfo.totalPages}
        onFilterChange={handleFilterChange}
        onSortChange={setSortBy}
        onClearFilters={clearFilters}
      />

      <ExploreCatalog
        places={sortedPlaces}
        pageInfo={pageInfo}
        loading={loading}
        error={error}
        hasActiveFilters={hasActiveFilters}
        showAllGrid={showAllGrid}
        favoriteIds={activeFavoriteIds}
        onToggleGridMode={() => setShowAllGrid((prev) => !prev)}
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
