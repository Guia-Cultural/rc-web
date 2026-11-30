export const PRICE_LABELS = {
  GRATUITO: "Gratuito",
  BARATO: "Econômico",
  MODERADO: "Moderado",
  CARO: "Confortável",
};

export const UF_LIST = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO",
  "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR",
  "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
];

const CATEGORY_THEMES = {
  natureza: { key: "natureza", color: "#1EA850", soft: "#E5F6E8", badge: "#7CE39B" },
  historia: { key: "historia", color: "#D97706", soft: "#FFF3E0", badge: "#FFD166" },
  praias: { key: "praias", color: "#1F5FD9", soft: "#E6F4FE", badge: "#7DD3FC" },
  cidades: { key: "cidades", color: "#4F46E5", soft: "#EEF2FF", badge: "#A5B4FC" },
  aventura: { key: "aventura", color: "#EA580C", soft: "#FFF1E6", badge: "#FDBA74" },
  gastronomia: { key: "gastronomia", color: "#E11D48", soft: "#FFEBEF", badge: "#FDA4AF" },
};

export function resolveCategoryTheme(categoryName = "") {
  const norm = String(categoryName).toLowerCase();
  if (norm.includes("praia") || norm.includes("litoral")) return CATEGORY_THEMES.praias;
  if (norm.includes("natur") || norm.includes("eco") || norm.includes("parque")) return CATEGORY_THEMES.natureza;
  if (norm.includes("avent") || norm.includes("trilha") || norm.includes("serra")) return CATEGORY_THEMES.aventura;
  if (norm.includes("gastr") || norm.includes("sabores") || norm.includes("comid")) return CATEGORY_THEMES.gastronomia;
  if (norm.includes("urb") || norm.includes("cidad")) return CATEGORY_THEMES.cidades;
  return CATEGORY_THEMES.historia;
}

const PRICE_ORDER = { GRATUITO: 0, BARATO: 1, MODERADO: 2, CARO: 3 };

export function sortExplorarPlaces(places, sortKey = "nota") {
  const list = Array.isArray(places) ? [...places] : [];
  if (sortKey === "az") {
    return list.sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "pt-BR"));
  }
  if (sortKey === "free") {
    return list.sort((a, b) => {
      const pa = PRICE_ORDER[a.price] ?? 9;
      const pb = PRICE_ORDER[b.price] ?? 9;
      if (pa !== pb) return pa - pb;
      return Number(b.averageRating || 0) - Number(a.averageRating || 0);
    });
  }
  return list.sort((a, b) => {
    const diff = Number(b.averageRating || 0) - Number(a.averageRating || 0);
    if (diff !== 0) return diff;
    return Number(b.reviewCount || 0) - Number(a.reviewCount || 0);
  });
}

export function groupPlacesIntoRails(places = []) {
  const map = new Map();
  for (const place of places) {
    const label = place.categoryName || "Destaques Culturais";
    if (!map.has(label)) {
      map.set(label, {
        name: label,
        catId: place.catId || null,
        theme: resolveCategoryTheme(label),
        items: [],
      });
    }
    map.get(label).items.push(place);
  }
  return Array.from(map.values()).filter((rail) => rail.items.length > 0);
}

export function formatPlacePrice(place) {
  if (!place) return "Consulte";
  if (place.price === "GRATUITO") return "Gratuito";
  if (place.estimatedCost !== null && place.estimatedCost !== undefined) {
    return `R$ ${Number(place.estimatedCost).toFixed(0)}`;
  }
  return PRICE_LABELS[place.price] || "Consulte";
}
