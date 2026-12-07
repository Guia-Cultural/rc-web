import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useModal } from "../../../context/ModalContext";
import { cardImageUrl } from "../../../services/apiClient";
import { categoriesService } from "../../../services/categoriesService";
import { itinerariesService } from "../../../services/itinerariesService";
import { placesService } from "../../../services/placesService";
import { recommendationsService } from "../../../services/recommendationsService";
import { tripsService } from "../../../services/tripsService";
import { isFoodCategory, isLodgingCategory, UNKNOWN_PRICE_LABEL } from "../../explorar/exploreHelpers";
import { getExploreFallbackImage } from "../../explorar/exploreMedia";
import { roteiroImage } from "../data/images";
import { groupSizes } from "../data/roteiroData";
import { buildPlaceIds, orderByProximity, parseDestination } from "../utils/cityPlaces";
import { budgetStatus, estimateTripCosts, mergeAutoCosts } from "../utils/tripPlanner";

function toIsoDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function addDaysIso(isoDate, offset) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return toIsoDate(offset);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function diffDaysInclusive(startIso, endIso) {
  if (!startIso || !endIso) return 3;
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 3;
  return Math.round((end - start) / 86400000) + 1;
}

function getPlaceFallbackImage(categoryName = "") {
  // Restaurantes e hospedagens sem foto: ilustração da categoria (nunca a foto de outro lugar)
  if (isFoodCategory(categoryName) || isLodgingCategory(categoryName)) return getExploreFallbackImage(categoryName);
  const norm = String(categoryName || "").toLowerCase();
  if (norm.includes("praia")) return roteiroImage("card-praias");
  if (norm.includes("natur") || norm.includes("eco")) return roteiroImage("card-natureza");
  if (norm.includes("avent")) return roteiroImage("card-aventura");
  if (norm.includes("urb")) return roteiroImage("card-cidades");
  return roteiroImage("card-historico");
}

function formatPlacePrice(price, estimatedCost) {
  if (price === null || price === undefined) return UNKNOWN_PRICE_LABEL;
  if (price === "GRATUITO") return "Gratuito";
  if (estimatedCost !== null && estimatedCost !== undefined && Number(estimatedCost) > 0) {
    return `R$ ${Number(estimatedCost).toFixed(2)}`;
  }
  if (price === "BARATO") return "Barato";
  if (price === "MODERADO") return "Moderado";
  if (price === "CARO") return "Caro";
  return "Consulte";
}

// Limite de páginas (de 50 locais) por grupo, para não sobrecarregar a API em cidades grandes
const MAX_PAGES_PER_GROUP = 4;
const EMPTY_CITY = { culture: [], food: [], lodging: [], loading: false, error: "" };

// Busca locais da cidade página por página (até MAX_PAGES_PER_GROUP)
async function fetchCityPlaces(params) {
  const all = [];
  for (let page = 0; page < MAX_PAGES_PER_GROUP; page++) {
    const res = await placesService.getPagedPlaces({ ...params, page, size: 50 });
    const content = Array.isArray(res?.content) ? res.content : [];
    all.push(...content);
    if (res?.last !== false || content.length === 0) break;
  }
  return all;
}

function uniqueById(places) {
  const seen = new Set();
  return places.filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
}

// Imagem (foto própria ou ilustração da categoria) e texto de preço para os cartões
function enrichPlace(p) {
  return {
    ...p,
    imageUrl: p.coverImage ? cardImageUrl(p.coverImage) : getPlaceFallbackImage(p.categoryName),
    fallbackUrl: getPlaceFallbackImage(p.categoryName),
    priceLabel: formatPlacePrice(p.price, p.estimatedCost),
  };
}

const initialStart = toIsoDate(7);
const initialEnd = addDaysIso(initialStart, 2);

const initialState = {
  destination: "",
  state: "",
  startDate: initialStart,
  endDate: initialEnd,
  days: 3,
  group: "Solo",
  pace: "Equilibrado",
  categoryIds: [],
  attractions: [],
  attractionFilter: "all",
  meals: [],
  food: [],
  stay: "",
  // Locais reais escolhidos nas etapas de alimentação e hospedagem (ids do catálogo)
  foodPlaces: [],
  stayPlaceId: null,
  transports: [],
  budgetProfile: "",
  // Custos editados à mão (os demais são calculados pelas escolhas)
  costs: { lodging: 0, food: 0, tickets: 0, transport: 0 },
  costsManual: [],
};

const COST_KEYS = ["lodging", "food", "tickets", "transport"];
const toList = (value) => (Array.isArray(value) ? value : []);
const toNumber = (value) => (value === null || value === undefined ? null : Number(value));

// Campos completos do plano enviados em POST/PUT /trip (contrato §2.2)
function buildTripPayload(form, costs, budget) {
  return {
    destination: form.destination.trim(),
    startDate: form.startDate,
    endDate: form.endDate,
    budget,
    categoryIds: form.categoryIds,
    state: form.state || null,
    groupType: form.group || null,
    pace: form.pace || null,
    budgetProfile: form.budgetProfile || null,
    stayType: form.stay || null,
    // A hospedagem real escolhida é guardada pelo id do local
    stayOption: form.stayPlaceId ? String(form.stayPlaceId) : null,
    meals: form.meals,
    foodPreferences: form.food,
    transports: form.transports,
    costLodging: costs.lodging,
    costFood: costs.food,
    costTickets: costs.tickets,
    costTransport: costs.transport,
  };
}

export default function useItineraryBuilder() {
  const { isAuthenticated } = useAuth();
  const { openModal } = useModal();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState(() => ({
    ...initialState,
    destination: searchParams.get("destino") || "",
  }));
  const [categories, setCategories] = useState([]);
  const [savedTrips, setSavedTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [persistedDays, setPersistedDays] = useState([]);
  const [recommendationInfo, setRecommendationInfo] = useState("");
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  // Locais reais da cidade escolhida (passeios, restaurantes e hospedagens), carregados ao mudar o destino
  const [cityCatalog, setCityCatalog] = useState({ key: "", ...EMPTY_CITY });

  const [generated, setGenerated] = useState(false);
  const [activeDay, setActiveDay] = useState(0);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 3000);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  // Só as categorias carregam ao abrir a página; os locais vêm depois que a cidade é escolhida
  useEffect(() => {
    let active = true;
    categoriesService
      .getAll()
      .catch(() => [])
      .then((cats) => {
        if (active) setCategories(Array.isArray(cats) ? cats : []);
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshSavedTrips = useCallback(async () => {
    if (!isAuthenticated) {
      setSavedTrips([]);
      return;
    }
    try {
      const list = await tripsService.getMyTrips();
      setSavedTrips(Array.isArray(list) ? list : []);
    } catch {
      setSavedTrips([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refreshSavedTrips();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshSavedTrips]);

  const groupDaysFromItems = useCallback((items, startDate, totalDays) => {
    const byDayMap = new Map();
    items.forEach((item) => {
      const key = item.day;
      if (!byDayMap.has(key)) byDayMap.set(key, []);
      byDayMap.get(key).push({
        id: item.id,
        locId: item.locId,
        name: item.placeName || `Local #${item.locId}`,
        hours: item.placeBusinessHours || "Consulte o local",
        description: item.description || "",
        price: item.estimatedCost !== null && item.estimatedCost !== undefined ? Number(item.estimatedCost) : null,
        priceLabel: formatPlacePrice(item.price, item.estimatedCost),
        group: item.categoryName || "Cultural",
        city: item.placeCity,
        state: item.placeState,
        address: item.placeAddress,
      });
    });

    const daysCount = Math.max(1, totalDays || byDayMap.size || 1);
    const result = [];
    for (let i = 0; i < daysCount; i++) {
      const dateStr = startDate ? addDaysIso(startDate, i) : `Dia ${i + 1}`;
      const formattedDate = startDate
        ? new Date(`${dateStr}T00:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
        : "";
      const dayItems = byDayMap.get(dateStr) || [];
      result.push({
        day: i + 1,
        dateIso: dateStr,
        dateLabel: formattedDate ? `Dia ${i + 1} (${formattedDate})` : `Dia ${i + 1}`,
        items: dayItems,
      });
    }
    return result.filter((d) => d.items.length > 0 || result.length <= 7);
  }, []);

  const loadSavedTrip = useCallback(
    async (tripId) => {
      if (!isAuthenticated || !tripId) return;
      setSubmitting(true);
      setError("");
      try {
        const [trip, items] = await Promise.all([
          tripsService.getById(tripId),
          itinerariesService.getByTrip(tripId),
        ]);
        const daysCount = diffDaysInclusive(trip.startDate, trip.endDate);
        // Custos detalhados salvos voltam como valores fixos; viagens antigas (sem detalhe) usam o cálculo automático
        const savedCosts = {
          lodging: toNumber(trip.costLodging),
          food: toNumber(trip.costFood),
          tickets: toNumber(trip.costTickets),
          transport: toNumber(trip.costTransport),
        };
        const manualKeys = COST_KEYS.filter((key) => savedCosts[key] !== null);
        setForm((prev) => ({
          ...prev,
          destination: trip.destination,
          state: trip.state || "",
          startDate: trip.startDate,
          endDate: trip.endDate,
          days: Math.max(1, Math.min(30, daysCount)),
          group: trip.groupType || initialState.group,
          pace: trip.pace || initialState.pace,
          budgetProfile: trip.budgetProfile || "",
          stay: trip.stayType || "",
          // Viagens antigas guardavam um nome de opção ilustrativa; só ids numéricos são locais reais
          stayPlaceId: /^\d+$/.test(String(trip.stayOption || "")) ? Number(trip.stayOption) : null,
          foodPlaces: Array.isArray(items)
            ? [...new Set(items.filter((item) => isFoodCategory(item.categoryName)).map((item) => item.locId))]
            : [],
          meals: toList(trip.meals),
          food: toList(trip.foodPreferences),
          transports: toList(trip.transports),
          categoryIds: Array.isArray(trip.preferences) ? trip.preferences.map((p) => p.catId) : [],
          // Recarrega os locais escolhidos a partir das paradas salvas (contador e "Editar escolhas")
          attractions: Array.isArray(items)
            ? [
                ...new Set(
                  items
                    .filter((item) => !isFoodCategory(item.categoryName) && !isLodgingCategory(item.categoryName))
                    .map((item) => item.locId)
                ),
              ]
            : [],
          costs: Object.fromEntries(COST_KEYS.map((key) => [key, savedCosts[key] ?? 0])),
          costsManual: manualKeys,
        }));
        setActiveTrip(trip);
        setPersistedDays(groupDaysFromItems(Array.isArray(items) ? items : [], trip.startDate, daysCount));
        setIsPreviewMode(false);
        setRecommendationInfo("Roteiro recuperado do banco de dados.");
        setGenerated(true);
        setActiveDay(0);
        window.setTimeout(() => document.querySelector("#resultado")?.scrollIntoView({ behavior: "smooth" }), 50);
      } catch (err) {
        setError(err.message || "Não foi possível carregar o roteiro salvo.");
      } finally {
        setSubmitting(false);
      }
    },
    [groupDaysFromItems, isAuthenticated]
  );

  useEffect(() => {
    const tripIdParam = searchParams.get("tripId");
    if (tripIdParam && isAuthenticated) {
      const timer = window.setTimeout(() => {
        loadSavedTrip(tripIdParam);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isAuthenticated, loadSavedTrip, searchParams]);

  // Categorias da etapa de atrações (sem Gastronomia e Hospedagem, que têm etapas próprias)
  const attractionCategories = useMemo(
    () => categories.filter((cat) => !isFoodCategory(cat.name) && !isLodgingCategory(cat.name)),
    [categories]
  );
  const attractionCatIds = attractionCategories.map((cat) => cat.id).join(",");
  const foodCatId = categories.find((cat) => isFoodCategory(cat.name))?.id || null;
  const lodgingCatId = categories.find((cat) => isLodgingCategory(cat.name))?.id || null;
  const destinationInfo = useMemo(() => parseDestination(form.destination, form.state), [form.destination, form.state]);
  const cityKey = destinationInfo.city ? `${destinationInfo.city}|${destinationInfo.state}` : "";

  useEffect(() => {
    // Espera as categorias para separar passeios, restaurantes e hospedagens
    if (!cityKey || loadingCatalog) return undefined;
    let active = true;
    const base = { city: destinationInfo.city, state: destinationInfo.state || undefined };
    const cultureIds = attractionCatIds ? attractionCatIds.split(",") : [];
    // Uma busca por categoria de passeio; sem categorias conhecidas, busca tudo e tira comida/hospedagem
    const loadCulture = () =>
      cultureIds.length
        ? Promise.all(cultureIds.map((catId) => fetchCityPlaces({ ...base, catId }))).then((lists) => lists.flat())
        : fetchCityPlaces(base).then((list) =>
            list.filter((p) => !isFoodCategory(p.categoryName) && !isLodgingCategory(p.categoryName))
          );
    // Espera a pessoa parar de digitar o destino antes de buscar
    const timer = window.setTimeout(() => {
      setCityCatalog((prev) => ({ ...prev, key: cityKey, loading: true, error: "" }));
      Promise.all([
        loadCulture(),
        foodCatId ? fetchCityPlaces({ ...base, catId: foodCatId }) : [],
        lodgingCatId ? fetchCityPlaces({ ...base, catId: lodgingCatId }) : [],
      ])
        .then(([culture, food, lodging]) => {
          if (!active) return;
          setCityCatalog({
            key: cityKey,
            culture: uniqueById(culture).map(enrichPlace),
            food: food.map(enrichPlace),
            lodging: lodging.map(enrichPlace),
            loading: false,
            error: "",
          });
        })
        .catch((err) => {
          if (!active) return;
          setCityCatalog({
            key: cityKey,
            ...EMPTY_CITY,
            error: err.message || "Não foi possível carregar os locais desta cidade.",
          });
        });
    }, 400);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [attractionCatIds, cityKey, destinationInfo.city, destinationInfo.state, foodCatId, lodgingCatId, loadingCatalog]);

  // Só usa a lista quando ela é da cidade atual
  const currentCity = cityCatalog.key === cityKey ? cityCatalog : EMPTY_CITY;
  const cityLoading = Boolean(cityKey) && (loadingCatalog || cityCatalog.key !== cityKey || cityCatalog.loading);
  const approvedPlaces = currentCity.culture;

  const groupCount = groupSizes[form.group] ?? 1;
  const selectedPlaces = useMemo(
    () => approvedPlaces.filter((place) => form.attractions.includes(place.id)),
    [approvedPlaces, form.attractions]
  );
  // Custos efetivos: calculados pelas escolhas, exceto os campos editados à mão
  const costs = useMemo(
    () => mergeAutoCosts(form.costs, estimateTripCosts(form, selectedPlaces), form.costsManual),
    [form, selectedPlaces]
  );
  const perPerson = COST_KEYS.reduce((sum, key) => sum + Number(costs[key] || 0), 0);
  const totals = {
    perPerson,
    perDay: perPerson / Math.max(form.days, 1),
    group: perPerson * groupCount,
  };
  const budget = budgetStatus(totals, form.budgetProfile, form.days);
  const formView = useMemo(() => ({ ...form, costs }), [form, costs]);

  // Os locais já vêm só da cidade escolhida; aqui ficam os filtros de categoria e preço
  const filteredAttractions = useMemo(() => {
    return approvedPlaces.filter((place) => {
      // Restaurantes e hospedagens têm etapas próprias (alimentação e hospedagem)
      if (isFoodCategory(place.categoryName) || isLodgingCategory(place.categoryName)) {
        return false;
      }
      if (form.categoryIds.length > 0 && !form.categoryIds.includes(place.catId)) {
        return false;
      }
      if (form.attractionFilter === "free" && place.price !== "GRATUITO") {
        return false;
      }
      // Preço desconhecido (ex.: local importado) não é tratado como pago.
      if (form.attractionFilter === "paid" && (!place.price || place.price === "GRATUITO")) {
        return false;
      }
      return true;
    });
  }, [approvedPlaces, form.attractionFilter, form.categoryIds]);

  // Restaurantes e hospedagens ordenados pela proximidade dos passeios escolhidos (ou dos passeios da cidade)
  const proximityReference = selectedPlaces.length > 0 ? selectedPlaces : filteredAttractions;
  const cityFood = useMemo(
    () => orderByProximity(currentCity.food, proximityReference),
    [currentCity.food, proximityReference]
  );
  const cityLodging = useMemo(
    () => orderByProximity(currentCity.lodging, proximityReference),
    [currentCity.lodging, proximityReference]
  );

  const stayPlace = cityLodging.find((p) => p.id === form.stayPlaceId) || null;
  const chosenFoodPlaces = cityFood.filter((p) => form.foodPlaces.includes(p.id));

  const update = (patch) => {
    setForm((current) => {
      const next = { ...current, ...patch };
      if (patch.days !== undefined && patch.startDate === undefined && patch.endDate === undefined) {
        const clamped = Math.max(1, Math.min(30, Number(patch.days)));
        next.days = clamped;
        next.endDate = addDaysIso(next.startDate, clamped - 1);
      } else if (patch.startDate !== undefined || patch.endDate !== undefined) {
        const diff = diffDaysInclusive(next.startDate, next.endDate);
        if (diff >= 1 && diff <= 30) {
          next.days = diff;
        }
      }
      return next;
    });
  };

  // Edição manual de um custo: o campo deixa de ser recalculado
  const setCost = (key, value) => {
    setForm((current) => ({
      ...current,
      costs: { ...current.costs, [key]: Math.max(0, Number(value) || 0) },
      costsManual: current.costsManual.includes(key) ? current.costsManual : [...current.costsManual, key],
    }));
  };

  // Escolher o perfil reaplica o cálculo automático; o transporte digitado pela pessoa é mantido
  const selectBudgetProfile = (profileName) => {
    setForm((current) => ({
      ...current,
      budgetProfile: profileName,
      costsManual: current.costsManual.filter((key) => key === "transport"),
    }));
  };

  const toggle = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  };

  const generate = async () => {
    const daysCount = diffDaysInclusive(form.startDate, form.endDate);
    if (!form.destination.trim()) {
      setError("Escolha ou digite um destino antes de gerar o roteiro.");
      return;
    }
    if (!form.startDate || !form.endDate || daysCount < 1) {
      setError("A data final deve ser igual ou posterior à data inicial.");
      return;
    }
    if (daysCount > 30) {
      setError("A viagem pode ter no máximo 30 dias (regra do sistema).");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const budgetAmount = totals.perPerson > 0 ? totals.perPerson : 0;
      const maxPerDay = form.pace === "Intenso" ? 4 : form.pace === "Tranquilo" ? 2 : 3;
      // Passeios + restaurantes + hospedagem reais escolhidos (null = sugestão automática do servidor)
      const placeIds = buildPlaceIds({
        attractions: form.attractions,
        foodPlaceIds: form.foodPlaces,
        stayPlaceId: form.stayPlaceId,
        fallbackAttractions: filteredAttractions.slice(0, daysCount * maxPerDay).map((p) => p.id),
      });

      if (!isAuthenticated) {
        const preview = await recommendationsService.preview({
          destination: form.destination.trim(),
          categoryIds: form.categoryIds,
          budget: totals.perPerson > 0 ? totals.perPerson : null,
          days: daysCount,
        });
        const recPlaces = Array.isArray(preview?.places) ? preview.places : [];
        const pool = [...approvedPlaces, ...cityFood, ...cityLodging];
        const selectedPlaces = placeIds
          ? placeIds.map((id) => pool.find((p) => p.id === id)).filter(Boolean)
          : recPlaces.map((r) => ({
              ...r.place,
              priceLabel: formatPlacePrice(r.place.price, r.place.estimatedCost),
            }));

        if (selectedPlaces.length === 0) {
          setError(preview?.message || "Nenhum local aprovado encontrado para este destino.");
          return;
        }

        const previewDays = [];
        const perDay = Math.min(maxPerDay, Math.max(1, Math.ceil(selectedPlaces.length / daysCount)));
        let idx = 0;
        for (let d = 0; d < daysCount && idx < selectedPlaces.length; d++) {
          const slice = selectedPlaces.slice(idx, idx + perDay);
          idx += slice.length;
          const dateIso = addDaysIso(form.startDate, d);
          previewDays.push({
            day: d + 1,
            dateIso,
            dateLabel: `Dia ${d + 1} (${new Date(`${dateIso}T00:00:00`).toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
            })})`,
            items: slice.map((p) => ({
              locId: p.id,
              name: p.name,
              hours: p.businessHours,
              price: p.estimatedCost !== null && p.estimatedCost !== undefined ? Number(p.estimatedCost) : null,
              priceLabel: formatPlacePrice(p.price, p.estimatedCost),
              group: p.categoryName || "Cultural",
              city: p.city,
              state: p.state,
            })),
          });
        }

        setActiveTrip(null);
        setPersistedDays(previewDays);
        setIsPreviewMode(true);
        setRecommendationInfo(
          `${preview?.message || "Prévia calculada com locais reais."} Entre na sua conta para salvar este roteiro no banco de dados.`
        );
        setGenerated(true);
        setActiveDay(0);
        window.setTimeout(() => document.querySelector("#resultado")?.scrollIntoView({ behavior: "smooth" }), 50);
        return;
      }

      // Usuário autenticado: cria (ou, ao editar uma viagem salva, atualiza) a viagem e gera o itinerário no MySQL
      const payload = buildTripPayload(form, costs, budgetAmount);
      const editing = Boolean(activeTrip?.id);
      const savedTrip = editing
        ? await tripsService.update(activeTrip.id, payload)
        : await tripsService.create(payload);
      const generateOptions = {
        placeIds,
        maxPerDay,
      };

      let items = [];
      try {
        items = await itinerariesService.generateForTrip(savedTrip.id, generateOptions);
      } catch (genErr) {
        // Evita viagem nova órfã sem roteiro; uma viagem já existente (edição) é mantida
        if (!editing) await tripsService.remove(savedTrip.id).catch(() => {});
        throw genErr;
      }

      setActiveTrip(savedTrip);
      setPersistedDays(groupDaysFromItems(Array.isArray(items) ? items : [], savedTrip.startDate, daysCount));
      setIsPreviewMode(false);
      setRecommendationInfo(`Viagem #${savedTrip.id} e roteiro ${editing ? "atualizados" : "salvos"} no banco de dados.`);
      setGenerated(true);
      setActiveDay(0);
      showToast(editing ? "Viagem e roteiro atualizados." : "Viagem e roteiro salvos com sucesso!");
      await refreshSavedTrips();
      window.setTimeout(() => document.querySelector("#resultado")?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (err) {
      setError(err.message || "Não foi possível gerar o roteiro.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setForm(initialState);
    setGenerated(false);
    setActiveTrip(null);
    setPersistedDays([]);
    setError("");
    setActiveDay(0);
  };

  const copySummary = async () => {
    const summary = `${form.destination} · ${form.days} dias (${form.startDate} a ${form.endDate})\n${persistedDays
      .map((day) => `${day.dateLabel}: ${day.items.map((item) => item.name).join(", ")}`)
      .join("\n")}`;
    try {
      await navigator.clipboard.writeText(summary);
      showToast("Resumo copiado.");
    } catch {
      showToast("Não foi possível copiar o resumo.");
    }
  };

  const promptLoginToSave = () => {
    openModal("entrar");
  };

  const deleteSavedTrip = async (tripId) => {
    if (!isAuthenticated || !tripId) return;
    setError("");
    try {
      await tripsService.remove(tripId);
      if (activeTrip?.id === tripId) {
        setActiveTrip(null);
        setPersistedDays([]);
        setGenerated(false);
        setActiveDay(0);
      }
      showToast(`Viagem #${tripId} excluída.`);
      await refreshSavedTrips();
    } catch (err) {
      setError(err.message || "Não foi possível excluir a viagem.");
    }
  };

  const updateItineraryItem = async (itemId, { day, locId, description }) => {
    if (!isAuthenticated || !activeTrip?.id || !itemId) return;
    setError("");
    const updatedItems = await (async () => {
      await itinerariesService.update(itemId, {
        tripId: activeTrip.id,
        day,
        locId,
        description,
      });
      return itinerariesService.getByTrip(activeTrip.id);
    })();
    const daysCount = diffDaysInclusive(activeTrip.startDate, activeTrip.endDate);
    setPersistedDays(groupDaysFromItems(Array.isArray(updatedItems) ? updatedItems : [], activeTrip.startDate, daysCount));
    showToast("Parada do roteiro atualizada.");
    await refreshSavedTrips();
  };

  const deleteItineraryItem = async (itemId) => {
    if (!isAuthenticated || !activeTrip?.id || !itemId) return;
    setError("");
    await itinerariesService.remove(itemId);
    const items = await itinerariesService.getByTrip(activeTrip.id);
    const daysCount = diffDaysInclusive(activeTrip.startDate, activeTrip.endDate);
    setPersistedDays(groupDaysFromItems(Array.isArray(items) ? items : [], activeTrip.startDate, daysCount));
    showToast("Parada removida do roteiro.");
    await refreshSavedTrips();
  };

  return {
    form: formView,
    update,
    toggle,
    setCost,
    selectBudgetProfile,
    budget,
    categories,
    approvedPlaces,
    filteredAttractions,
    attractionCategories,
    cityName: destinationInfo.city,
    cityFood,
    cityLodging,
    cityPlacesLoading: cityLoading,
    cityPlacesError: currentCity.error,
    stayPlace,
    chosenFoodPlaces,
    savedTrips,
    activeTrip,
    loadSavedTrip,
    deleteSavedTrip,
    updateItineraryItem,
    deleteItineraryItem,
    loadingCatalog: cityLoading,
    submitting,
    generated,
    isPreviewMode,
    recommendationInfo,
    generate,
    reset,
    totals,
    groupCount,
    itinerary: persistedDays,
    activeDay,
    setActiveDay,
    error,
    toast,
    copySummary,
    promptLoginToSave,
  };
}
