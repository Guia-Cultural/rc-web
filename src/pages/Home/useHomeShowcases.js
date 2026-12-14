/* ==========================================================================
   useHomeShowcases — dados das vitrines por categoria da Home.
   1 consulta de categorias + 1 consulta por categoria (GET /places/paged?catId=&size=8),
   todas em paralelo e canceláveis (AbortController). A API já devolve os locais com
   fotos próprias primeiro; aqui a ordem não é alterada.
========================================================================== */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { categoriesService } from "../../services/categoriesService";
import { placesService } from "../../services/placesService";

export const HOME_PLACES_PER_CATEGORY = 8;
const EMPTY_LIST = [];

const isAbort = (err) => err?.name === "AbortError";

export function useHomeShowcases() {
  const [categoriesState, setCategoriesState] = useState({ status: "loading", items: EMPTY_LIST, error: "" });
  // Por categoria: { status: "loading" | "ready" | "error", places, total, error, retrying }
  const [byCategory, setByCategory] = useState({});
  const categoriesControllerRef = useRef(null);
  const placesControllersRef = useRef(new Map());

  const loadCategoryPlaces = useCallback(async (category) => {
    placesControllersRef.current.get(category.id)?.abort();
    const controller = new AbortController();
    placesControllersRef.current.set(category.id, controller);
    try {
      const response = await placesService.getPagedPlaces(
        { catId: category.id, page: 0, size: HOME_PLACES_PER_CATEGORY },
        { signal: controller.signal }
      );
      if (controller.signal.aborted) return;
      const places = Array.isArray(response?.content) ? response.content : [];
      setByCategory((prev) => ({
        ...prev,
        [category.id]: {
          status: "ready",
          places,
          total: Number(response?.totalElements ?? places.length),
          error: "",
          retrying: false,
        },
      }));
    } catch (err) {
      if (isAbort(err) || controller.signal.aborted) return;
      setByCategory((prev) => ({
        ...prev,
        [category.id]: {
          status: "error",
          places: EMPTY_LIST,
          total: 0,
          error: err.message || "Não foi possível carregar os locais desta categoria.",
          retrying: false,
        },
      }));
    }
  }, []);

  const loadCategories = useCallback(async () => {
    categoriesControllerRef.current?.abort();
    const controller = new AbortController();
    categoriesControllerRef.current = controller;
    try {
      const response = await categoriesService.getAll({ signal: controller.signal });
      if (controller.signal.aborted) return;
      const items = Array.isArray(response) ? response : EMPTY_LIST;
      setCategoriesState({ status: "ready", items, error: "" });
      items.forEach((category) => loadCategoryPlaces(category));
    } catch (err) {
      if (isAbort(err) || controller.signal.aborted) return;
      setCategoriesState({
        status: "error",
        items: EMPTY_LIST,
        error: err.message || "Não foi possível carregar as categorias.",
      });
    }
  }, [loadCategoryPlaces]);

  useEffect(() => {
    const placesControllers = placesControllersRef.current;
    loadCategories();
    return () => {
      categoriesControllerRef.current?.abort();
      placesControllers.forEach((controller) => controller.abort());
      placesControllers.clear();
    };
  }, [loadCategories]);

  const retryCategories = useCallback(() => {
    setCategoriesState({ status: "loading", items: EMPTY_LIST, error: "" });
    setByCategory({});
    loadCategories();
  }, [loadCategories]);

  const retryCategory = useCallback(
    (category) => {
      setByCategory((prev) => ({
        ...prev,
        [category.id]: { ...(prev[category.id] || { places: EMPTY_LIST, total: 0 }), status: "error", retrying: true },
      }));
      loadCategoryPlaces(category);
    },
    [loadCategoryPlaces]
  );

  const categories = categoriesState.items;
  const settled =
    categoriesState.status !== "loading" &&
    categories.every((category) => byCategory[category.id] && byCategory[category.id].status !== "loading");

  // Lista plana (Hero, recomendações): só existe depois que todas as consultas terminaram,
  // para não reinicializar as interações da Home a cada categoria que chega.
  const flatPlaces = useMemo(() => {
    if (!settled) return EMPTY_LIST;
    const seen = new Set();
    const flat = [];
    categories.forEach((category) => {
      (byCategory[category.id]?.places || EMPTY_LIST).forEach((place) => {
        if (!seen.has(place.id)) {
          seen.add(place.id);
          flat.push(place);
        }
      });
    });
    return flat;
  }, [settled, categories, byCategory]);

  return {
    categoriesState,
    byCategory,
    // Categorias para os cards/recomendações do script da Home: só depois das consultas terminarem
    // (uma única reinicialização das interações, como antes das vitrines).
    categories: settled ? categories : EMPTY_LIST,
    settled,
    flatPlaces,
    retryCategories,
    retryCategory,
  };
}
