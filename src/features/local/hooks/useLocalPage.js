import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useModal } from "../../../context/ModalContext";
import { cardImageUrl, resolveAssetUrl } from "../../../services/apiClient";
import { categoriesService } from "../../../services/categoriesService";
import { favoritesService } from "../../../services/favoritesService";
import { reportsService } from "../../../services/reportsService";
import { feedbacksService } from "../../../services/feedbacksService";
import { placesService } from "../../../services/placesService";
import { sortByCityThenDistance } from "../../../utils/geo";
import { friendlyLabel } from "../../../utils/labels";
import { isFoodCategory, isLodgingCategory, priceKind, UNKNOWN_PRICE_LABEL } from "../../explorar/exploreHelpers";
import { getExploreFallbackImage } from "../../explorar/exploreMedia";
import { localImage } from "../data/images";
import { themes } from "../data/localData";

const PRICE_TEXT = {
  GRATUITO: "Entrada gratuita",
  BARATO: "Faixa econômica (Barato)",
  MODERADO: "Faixa moderada",
  CARO: "Faixa confortável / Caro",
};

function resolveThemeKey(categoryName = "", city = "") {
  const hay = `${categoryName} ${city}`.toLowerCase();
  if (isLodgingCategory(categoryName) || isFoodCategory(categoryName)) return "cidades";
  if (hay.includes("praia")) return "praias";
  if (hay.includes("natur") || hay.includes("eco") || hay.includes("parque")) return "natureza";
  if (hay.includes("avent") || hay.includes("trilha") || hay.includes("mirante")) return "aventura";
  if (hay.includes("urb") || hay.includes("gastr") || hay.includes("são paulo") || hay.includes("rio de janeiro")) {
    if (hay.includes("arte") || hay.includes("museu") || hay.includes("hist")) return "historico";
    return "cidades";
  }
  if (hay.includes("hist") || hay.includes("arte") || hay.includes("museu")) return "historico";
  if (hay.includes("serra") || hay.includes("campos")) return "montanhas";
  return "historico";
}

function adaptPlace(apiPlace) {
  if (!apiPlace) return null;
  const themeKey = resolveThemeKey(apiPlace.categoryName, apiPlace.city);
  const theme = themes[themeKey] || themes.historico;

  const uploadedImages = Array.isArray(apiPlace.images)
    ? apiPlace.images.map((img) => ({
        id: img.id,
        url: resolveAssetUrl(img.url),
        name: img.originalName || apiPlace.name,
        cover: Boolean(img.cover),
        uploaded: true,
        // Fotos importadas de acervos abertos trazem autoria e licença (atribuição obrigatória)
        author: img.author || "",
        license: img.license || "",
        licenseUrl: img.licenseUrl || "",
        sourceUrl: img.sourceUrl || "",
        // Foto enviada para um local aprovado: aguarda revisão e ainda não é pública
        pending: Boolean(img.pending),
      }))
    : [];
  const publicImages = uploadedImages.filter((img) => !img.pending);

  // Restaurantes e hospedagens sem foto usam só a ilustração da categoria (nunca a foto de outro lugar)
  const usesCategoryIllustration = isFoodCategory(apiPlace.categoryName) || isLodgingCategory(apiPlace.categoryName);
  const categoryIllustration = usesCategoryIllustration ? getExploreFallbackImage(apiPlace.categoryName) : "";
  const fallbackKeys = usesCategoryIllustration ? [null] : theme.gallery;

  const gallery =
    publicImages.length > 0
      ? publicImages
      : fallbackKeys.map((key, idx) => ({
          id: `fallback-${idx}`,
          url: categoryIllustration || localImage(key),
          name: `${apiPlace.name} — ilustrativa ${idx + 1}`,
          cover: idx === 0,
          uploaded: false,
        }));

  // Prioridade da imagem principal: 1) capa definida no local, 2) foto marcada como capa
  // ou primeira foto da galeria, 3) ilustração do tema (apenas decorativa, sinalizada na tela).
  const coverPhoto = publicImages.find((img) => img.cover) || publicImages[0];
  const photoUrl = apiPlace.coverImage ? resolveAssetUrl(apiPlace.coverImage) : coverPhoto?.url || "";
  const heroFallbackUrl = categoryIllustration || localImage(theme.hero);
  const heroUrl = photoUrl || heroFallbackUrl;
  const fallbackCardUrl = categoryIllustration || localImage(theme.card);
  const cardUrl = (apiPlace.coverImage ? cardImageUrl(apiPlace.coverImage) : photoUrl) || fallbackCardUrl;
  const kind = priceKind(apiPlace);

  return {
    ...apiPlace,
    theme: themeKey,
    themeObj: theme,
    location: `${apiPlace.city}, ${apiPlace.state}`,
    category: apiPlace.categoryName || "Cultural",
    // Preço desconhecido (price null) não conta como gratuito nem como pago
    paid: kind === "paid",
    free: kind === "free",
    priceLabel:
      kind === "unknown"
        ? UNKNOWN_PRICE_LABEL
        : apiPlace.estimatedCost !== null && apiPlace.estimatedCost !== undefined
          ? apiPlace.price === "GRATUITO"
            ? "Gratuito"
            : `R$ ${Number(apiPlace.estimatedCost).toFixed(2)}`
          : PRICE_TEXT[apiPlace.price] || "Consulte o local",
    heroUrl,
    heroIsPhoto: Boolean(photoUrl),
    heroFallbackUrl,
    cardUrl,
    fallbackCardUrl,
    gallery,
    uploadedImages,
    hasPublicPhotos: publicImages.length > 0,
  };
}

export default function useLocalPage() {
  const { id: routeId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { openModal } = useModal();

  const targetPlaceId = routeId || searchParams.get("id");

  const [allPlaces, setAllPlaces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentApiPlace, setCurrentApiPlace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const activeFavoriteIds = isAuthenticated ? favoriteIds : [];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [modal, setModal] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [toast, setToast] = useState("");
  const [reviewSort, setReviewSort] = useState("recentes");
  const [filters, setFilters] = useState({ query: "", state: "", price: "" });
  const [themeSelection, setThemeSelection] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  const activePlaceKey = targetPlaceId ? String(targetPlaceId) : String(currentApiPlace?.id || "");
  const themeOverride = themeSelection?.placeKey === activePlaceKey ? themeSelection.themeKey : null;
  const setThemeOverride = useCallback(
    (themeKey) => {
      setThemeSelection(themeKey ? { placeKey: activePlaceKey, themeKey } : null);
    },
    [activePlaceKey]
  );

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadCatalogAndPlace = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const catsPromise = categoriesService.getAll().catch(() => []);
      const pagedPromise = placesService
        .getPagedPlaces({ page: 0, size: 12 })
        .then((res) => (Array.isArray(res?.content) ? res.content : []))
        .catch(() => []);

      if (targetPlaceId) {
        // Carrega o local solicitado e suas avaliações diretamente sem bloquear no catálogo
        const [selected, fbList, catsList, pagedList] = await Promise.all([
          placesService.getById(targetPlaceId),
          feedbacksService.getByPlace(targetPlaceId).catch(() => []),
          catsPromise,
          pagedPromise,
        ]);
        // "Outros destinos" começa pelos locais da mesma cidade do local aberto
        const sameCity = selected?.city
          ? await placesService
              .getPagedPlaces({ city: selected.city, state: selected.state || undefined, page: 0, size: 12 })
              .then((res) => (Array.isArray(res?.content) ? res.content : []))
              .catch(() => [])
          : [];
        const sameCityIds = new Set(sameCity.map((p) => p.id));
        setCurrentApiPlace(selected);
        setReviews(Array.isArray(fbList) ? fbList : []);
        setCategories(Array.isArray(catsList) ? catsList : []);
        setAllPlaces([...sameCity, ...pagedList.filter((p) => !sameCityIds.has(p.id))]);
      } else {
        const [pagedList, catsList] = await Promise.all([pagedPromise, catsPromise]);
        setAllPlaces(pagedList);
        setCategories(Array.isArray(catsList) ? catsList : []);
        const selected = pagedList[0] || null;
        setCurrentApiPlace(selected);
        if (selected?.id) {
          const fbList = await feedbacksService.getByPlace(selected.id).catch(() => []);
          setReviews(Array.isArray(fbList) ? fbList : []);
        } else {
          setReviews([]);
        }
      }
    } catch (err) {
      // 404 (ou 400 para id inválido) em /places/:id significa que o local não existe
      if (err.status === 404 || err.status === 400) {
        setNotFound(true);
        setError("Local não encontrado.");
      } else {
        setError(err.message || "Não foi possível carregar os dados do local.");
      }
      setCurrentApiPlace(null);
    } finally {
      setLoading(false);
    }
  }, [targetPlaceId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadCatalogAndPlace();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCatalogAndPlace]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    favoritesService
      .getMyFavorites()
      .then((favs) => setFavoriteIds(Array.isArray(favs) ? favs.map((f) => f.locId) : []))
      .catch(() => setFavoriteIds([]));
  }, [isAuthenticated]);

  const place = useMemo(() => {
    const base = adaptPlace(currentApiPlace);
    if (!base || !themeOverride || !themes[themeOverride]) return base;
    return {
      ...base,
      theme: themeOverride,
      themeObj: themes[themeOverride],
    };
  }, [currentApiPlace, themeOverride]);

  useEffect(() => {
    if (place?.name) {
      document.title = `${place.name} – Rota Cultural`;
    } else {
      document.title = "Locais – Rota Cultural";
    }
  }, [place?.name]);

  const adaptedList = useMemo(() => allPlaces.map(adaptPlace).filter(Boolean), [allPlaces]);

  const visiblePlaces = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase("pt-BR");
    const filtered = adaptedList.filter((item) => {
      if (place?.id && item.id === place.id) return false;
      const matchesQuery =
        !query || `${item.name} ${item.location} ${item.category}`.toLocaleLowerCase("pt-BR").includes(query);
      const matchesState = !filters.state || item.state === filters.state;
      const matchesPrice =
        !filters.price || (filters.price === "g" ? item.free : item.paid);
      return matchesQuery && matchesState && matchesPrice;
    });
    // Primeiro os locais da mesma cidade, depois os do mesmo estado; dentro de cada faixa, fotos reais primeiro.
    const byProximity = place ? sortByCityThenDistance(filtered, place) : filtered;
    const sameText = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    return [...byProximity].sort((a, b) => {
      if (place) {
        const tier = (item) =>
          sameText(item.city, place.city) && sameText(item.state, place.state)
            ? 0
            : sameText(item.state, place.state)
              ? 1
              : 2;
        const tierDiff = tier(a) - tier(b);
        if (tierDiff !== 0) return tierDiff;
      }
      return Number(Boolean(b.hasPublicPhotos)) - Number(Boolean(a.hasPublicPhotos));
    });
  }, [adaptedList, filters, place]);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      if (reviewSort === "melhor") return Number(b.assessment) - Number(a.assessment);
      if (reviewSort === "pior") return Number(a.assessment) - Number(b.assessment);
      return String(b.dateCreate || b.id).localeCompare(String(a.dateCreate || a.id));
    });
  }, [reviewSort, reviews]);

  const isFavorite = Boolean(place?.id && activeFavoriteIds.includes(place.id));

  // Denúncia do local (somente autenticado; o backend aceita apenas locais aprovados)
  const openReport = () => {
    if (!isAuthenticated) {
      openModal("entrar");
      return;
    }
    setModal("report");
  };

  const reportPlace = async (reason, details) => {
    await reportsService.create({ locId: place.id, reason, details: details.trim() || null });
    setModal(null);
    showToast("Denúncia enviada. Um administrador vai analisar.");
  };

  const choosePlace = (nextId) => {
    navigate(`/local/${nextId}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleFavoriteById = async (targetId) => {
    if (!targetId) return;
    if (!isAuthenticated) {
      openModal("entrar");
      return;
    }
    const alreadyFav = activeFavoriteIds.includes(targetId);
    try {
      if (alreadyFav) {
        await favoritesService.removeByPlace(targetId);
        setFavoriteIds((prev) => prev.filter((id) => id !== targetId));
        showToast("Local removido dos favoritos.");
      } else {
        await favoritesService.add(targetId);
        setFavoriteIds((prev) => [...prev, targetId]);
        showToast("Local salvo nos favoritos.");
      }
    } catch (err) {
      showToast(err.message || "Erro ao atualizar favoritos.");
    }
  };

  const toggleFavorite = () => toggleFavoriteById(place?.id);

  const share = async () => {
    if (!place) return;
    const data = { title: place.name, text: place.description, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(`${data.title} — ${data.url}`);
      showToast("Link pronto para compartilhar.");
    } catch (err) {
      if (err?.name !== "AbortError") showToast("Não foi possível compartilhar agora.");
    }
  };

  const saveReview = async ({ assessment, commentary, existingId }) => {
    if (!place?.id) return;
    if (!isAuthenticated) {
      openModal("entrar");
      return;
    }
    try {
      if (existingId) {
        await feedbacksService.update(existingId, {
          locId: place.id,
          assessment,
          commentary,
        });
        showToast("Avaliação atualizada com sucesso.");
      } else {
        await feedbacksService.create({
          locId: place.id,
          assessment,
          commentary,
        });
        showToast("Avaliação publicada com sucesso.");
      }
      await loadCatalogAndPlace();
    } catch (err) {
      showToast(err.message || "Não foi possível salvar a avaliação.");
    }
  };

  const deleteReview = async (feedbackId) => {
    try {
      await feedbacksService.remove(feedbackId);
      showToast("Avaliação removida.");
      await loadCatalogAndPlace();
    } catch (err) {
      showToast(err.message || "Erro ao remover avaliação.");
    }
  };

  const createPlace = async (payload, files, existingPlaceId = null) => {
    let targetId = existingPlaceId;
    let status = "EM_AVALIACAO";
    if (!targetId) {
      const created = await placesService.create(payload);
      targetId = created?.id || null;
      status = created?.status || "EM_AVALIACAO";
    }
    if (files?.length && targetId) {
      try {
        await placesService.uploadImages(targetId, files, true);
      } catch (uploadErr) {
        const err = new Error(
          `Local #${targetId} salvo (${status}), mas o envio das fotos falhou: ${uploadErr.message}. Ajuste os arquivos e clique em "Reenviar fotos" sem duplicar o local.`,
          { cause: uploadErr }
        );
        err.createdPlaceId = targetId;
        throw err;
      }
    }
    setModal(null);
    showToast(
      status === "APROVADO"
        ? "Local cadastrado e aprovado."
        : "Local enviado e em avaliação pelo administrador."
    );
    await loadCatalogAndPlace();
    if (targetId) {
      navigate(`/local/${targetId}`);
    }
  };

  const updatePlace = async (payload, newFiles) => {
    if (!place?.id) return;
    const saved = await placesService.update(place.id, payload);
    let uploaded = [];
    if (newFiles?.length) {
      uploaded = await placesService.uploadImages(place.id, newFiles, false);
    }
    setModal(null);
    // Local aprovado editado pelo dono (resposta 202): a alteração vai para análise do administrador
    const sentForReview = Boolean(saved?.hasPendingEdit) && saved?.status === "APROVADO";
    const photosPending = Array.isArray(uploaded) && uploaded.some((img) => img?.pending);
    if (sentForReview || photosPending) {
      showToast(
        "Alteração enviada para análise. A página pública continua com a versão atual até a aprovação."
      );
    } else {
      showToast("Local atualizado com sucesso.");
    }
    await loadCatalogAndPlace();
  };

  // Exclusão autorizada: o backend só aceita o dono do local ou um ADMIN (403 para os demais).
  const deletePlace = async () => {
    if (!place?.id) return;
    try {
      await placesService.remove(place.id);
      setModal(null);
      navigate("/explorar");
    } catch (err) {
      showToast(err.message || "Não foi possível excluir o local.");
    }
  };

  const deletePlaceImage = async (imageId) => {
    if (!place?.id) return;
    try {
      await placesService.deleteImage(place.id, imageId);
      showToast("Imagem removida.");
      await loadCatalogAndPlace();
    } catch (err) {
      // O backend bloqueia a exclusão da última foto do local
      showToast(err.message || "Não foi possível remover a imagem.");
    }
  };

  const setPlaceCover = async (imageId) => {
    if (!place?.id) return;
    try {
      await placesService.setCoverImage(place.id, imageId);
      showToast("Capa do local atualizada.");
      await loadCatalogAndPlace();
    } catch (err) {
      showToast(err.message || "Não foi possível definir a capa.");
    }
  };

  const updatePlaceStatus = async (status, rejectionReason = "") => {
    if (!place?.id) return;
    try {
      await placesService.updateStatus(place.id, status, rejectionReason);
      showToast(`Status alterado para ${friendlyLabel(status).toLowerCase()}.`);
      await loadCatalogAndPlace();
    } catch (err) {
      showToast(err.message || "Erro ao atualizar status.");
    }
  };

  return {
    loading,
    error,
    notFound,
    place,
    allPlaces: adaptedList,
    categories,
    user,
    isAuthenticated,
    isFavorite,
    favoriteIds: activeFavoriteIds,
    toggleFavorite,
    toggleFavoriteById,
    share,
    openReport,
    reportPlace,
    choosePlace,
    reviews: sortedReviews,
    reviewSort,
    setReviewSort,
    saveReview,
    deleteReview,
    createPlace,
    updatePlace,
    deletePlaceImage,
    deletePlace,
    setPlaceCover,
    updatePlaceStatus,
    modal,
    setModal,
    lightbox,
    setLightbox,
    toast,
    showToast,
    filters,
    setFilters,
    visiblePlaces,
    themeOverride,
    setThemeOverride,
    reload: loadCatalogAndPlace,
  };
}
