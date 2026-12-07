// Funções simples de distância para ordenar locais por proximidade (sem dependências).

function toCoord(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

// { lat, lng } do local, ou null quando a latitude/longitude não foi informada
export function placeCoords(place) {
  const lat = toCoord(place?.latitude);
  const lng = toCoord(place?.longitude);
  if (lat === null || lng === null) return null;
  return { lat, lng };
}

// Distância aproximada em km (fórmula de Haversine)
export function distanceKm(a, b) {
  if (!a || !b) return null;
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Centro médio de uma lista de locais (ignora os que não têm coordenadas)
export function centroidOf(places = []) {
  const points = places.map(placeCoords).filter(Boolean);
  if (points.length === 0) return null;
  const sum = points.reduce((acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }), { lat: 0, lng: 0 });
  return { lat: sum.lat / points.length, lng: sum.lng / points.length };
}

// Ordena do mais perto ao mais longe do centro; locais sem coordenadas vão para o fim (ordem original mantida)
export function sortByDistance(places = [], center) {
  if (!center) return [...places];
  return places
    .map((place, index) => ({ place, index, km: distanceKm(center, placeCoords(place)) }))
    .sort((a, b) => {
      if (a.km === null && b.km === null) return a.index - b.index;
      if (a.km === null) return 1;
      if (b.km === null) return -1;
      return a.km - b.km || a.index - b.index;
    })
    .map((entry) => entry.place);
}

// "Outros destinos": mesma cidade primeiro, depois mesmo estado, depois o resto; em cada grupo, por distância
export function sortByCityThenDistance(places = [], reference) {
  if (!reference) return [...places];
  const sameText = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const group = (item) =>
    sameText(item.city, reference.city) && sameText(item.state, reference.state)
      ? 0
      : sameText(item.state, reference.state)
        ? 1
        : 2;
  const center = placeCoords(reference);
  const byGroup = [[], [], []];
  places.forEach((item) => byGroup[group(item)].push(item));
  return byGroup.flatMap((list) => sortByDistance(list, center));
}
