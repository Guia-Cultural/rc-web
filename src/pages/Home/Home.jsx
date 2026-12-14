/* ==========================================================================
   PÁGINA HOME — composição das seções do RotaCultural
   Consome locais, categorias, favoritos e recomendações da API real.
   ========================================================================== */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import IconSprite from "../../components/Shared/IconSprite/IconSprite";
import Hero from "../../components/Home/Hero/Hero";
import Destinos from "../../components/Home/Destinos/Destinos";
import SobreNos from "../../components/Home/SobreNos/SobreNos";
import Roteiros from "../../components/Home/Roteiros/Roteiros";
import Momentos from "../../components/Home/Momentos/Momentos";
import Blog from "../../components/Home/Blog/Blog";
import Recomendacao from "../../components/Home/Recomendacao/Recomendacao";
import Overlays from "../../components/Shared/Overlays/Overlays";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import { favoritesService } from "../../services/favoritesService";
import { recommendationsService } from "../../services/recommendationsService";
import { initializeHomeInteractions } from "../../features/Visit/scripts/homeInteractions";
import { useHomeShowcases } from "./useHomeShowcases";

// Aviso curto no toast global (#gtoast) da Home
let toastTimer = null;
function showHomeToast(message) {
  const toast = document.getElementById("gtoast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("rc-toast--visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("rc-toast--visible"), 2800);
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { openModal } = useModal();
  const navigate = useNavigate();

  // Vitrines: categorias reais + uma amostra (8 locais) por categoria, direto da API
  const { categoriesState, byCategory, categories, flatPlaces, retryCategories, retryCategory } = useHomeShowcases();
  const placeDialogRef = useRef(null);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const activeFavoriteIds = useMemo(
    () => (isAuthenticated ? favoriteIds : []),
    [isAuthenticated, favoriteIds]
  );

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      return undefined;
    }
    favoritesService
      .getMyFavorites()
      .then((favs) => {
        if (active) setFavoriteIds(Array.isArray(favs) ? favs.map((f) => f.locId) : []);
      })
      .catch(() => {
        if (active) setFavoriteIds([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleToggleFavorite = useCallback(
    async (placeId) => {
      const showToast = showHomeToast;
      if (!isAuthenticated) {
        openModal("entrar");
        return;
      }
      try {
        if (favoriteIds.includes(placeId)) {
          await favoritesService.removeByPlace(placeId);
          setFavoriteIds((prev) => prev.filter((id) => id !== placeId));
          showToast?.("Removido dos favoritos.");
        } else {
          await favoritesService.add(placeId);
          setFavoriteIds((prev) => [...prev, placeId]);
          showToast?.("Salvo nos favoritos.");
        }
      } catch (err) {
        showToast?.(err.message || "Erro ao atualizar favoritos.");
      }
    },
    [favoriteIds, isAuthenticated, openModal]
  );

  const handleRecommend = useCallback((payload) => {
    return recommendationsService.preview(payload);
  }, []);

  useEffect(() => {
    return initializeHomeInteractions({
      user,
      openModal,
      navigate,
      apiPlaces: flatPlaces,
      apiCategories: categories,
      registerPlaceDialog: (open) => {
        placeDialogRef.current = open;
      },
      onRecommend: handleRecommend,
    });
  }, [categories, flatPlaces, handleRecommend, navigate, openModal, user]);

  const showcases = {
    categoriesState,
    byCategory,
    favoriteIds: activeFavoriteIds,
    onToggleFavorite: handleToggleFavorite,
    onInspect: (place) => placeDialogRef.current?.(place),
    onRetryCategories: retryCategories,
    onRetryCategory: retryCategory,
  };

  return (
    <div className="home-page" style={{ overflowX: "clip" }}>
      <IconSprite />
      <main>
        <Hero />
        <Destinos showcases={showcases} />
        <SobreNos />
        <Roteiros />
        <Momentos />
        <Blog />
        <Recomendacao />
        <div className="marquee marquee--blue marquee--reverse" aria-hidden="true">
          <div className="marquee__track" id="endRib"></div>
        </div>
      </main>
      <Overlays />
    </div>
  );
}
