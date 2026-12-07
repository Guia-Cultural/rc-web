// Funções puras para usar no roteiro os restaurantes e hospedagens reais da cidade escolhida.
import { centroidOf, sortByDistance } from "../../../utils/geo.js";

// "Salvador – BA" → { city: "Salvador", state: "BA" }. Sem UF no texto, usa a UF escolhida no mapa.
export function parseDestination(destination = "", fallbackState = "") {
  const parts = String(destination || "")
    .split(/\s+[–-]\s+|,/)
    .map((part) => part.trim())
    .filter(Boolean);
  const city = parts[0] || "";
  const ufPart = parts.find((part, index) => index > 0 && /^[A-Za-z]{2}$/.test(part));
  const state = (ufPart || fallbackState || "").toUpperCase();
  return { city, state };
}

// Ordena do mais perto ao mais longe dos passeios escolhidos (ou dos locais da cidade).
// Sem coordenadas suficientes, mantém a ordem da API.
export function orderByProximity(places = [], referencePlaces = []) {
  const center = centroidOf(referencePlaces) || centroidOf(places);
  return sortByDistance(places, center);
}

// Lista de ids enviada ao gerador do roteiro: hospedagem (primeira parada, para o check-in),
// passeios escolhidos e restaurantes. Quando a pessoa só escolheu comida/hospedagem,
// completa com os primeiros passeios da cidade. Sem nenhuma escolha, devolve null (sugestão automática).
// A hospedagem não entra na agenda de visitas: ela aparece à parte em "Onde ficar"
// (salva em stayOption). Só passeios e restaurantes viram paradas do dia.
export function buildPlaceIds({ attractions = [], foodPlaceIds = [], fallbackAttractions = [] }) {
  if (attractions.length === 0 && foodPlaceIds.length === 0) return null;
  const culture = attractions.length > 0 ? attractions : fallbackAttractions;
  return [...new Set([...culture, ...foodPlaceIds])];
}
