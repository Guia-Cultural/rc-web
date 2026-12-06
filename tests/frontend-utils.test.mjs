import assert from "node:assert/strict";
import test from "node:test";
import {
  computeActivityTimeline,
  computeAdminStats,
  buildPlacesCsv,
  buildUsersCsv,
} from "../src/features/Admin/adminMetrics.js";
import { formatCountdown, formatMinutesToHHMM, parseBusinessHours } from "../src/features/local/utils/localHours.js";
import { BUDGET_PRESETS, buildDividerMaskUrl, getRegionForUf } from "../src/features/roteiros/data/brazilMapData.js";
import {
  formatPlacePrice,
  groupPlacesIntoRails,
  resolveCategoryTheme,
  sortExplorarPlaces,
} from "../src/features/explorar/exploreHelpers.js";
import { ApiError, apiRequest, clearStoredToken, resolveAssetUrl, setStoredToken } from "../src/services/apiClient.js";
import { fetchAddressByCep, formatCep, normalizeCepDigits } from "../src/utils/viacep.js";

test("resolveAssetUrl resolves /uploads paths against API_BASE_URL and keeps absolute URLs", () => {
  assert.equal(resolveAssetUrl(""), "");
  assert.equal(resolveAssetUrl("https://example.com/foto.jpg"), "https://example.com/foto.jpg");
  assert.equal(resolveAssetUrl("/uploads/places/1/capa.png"), "http://localhost:8081/uploads/places/1/capa.png");
});

test("apiRequest serializes query params, injects Bearer token, and surfaces HTTP errors cleanly", async () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  globalThis.window = new EventTarget();
  const originalFetch = globalThis.fetch;

  try {
    setStoredToken("jwt-token-test");
    let capturedUrl = "";
    let capturedAuth = "";

    globalThis.fetch = async (url, init) => {
      capturedUrl = url;
      capturedAuth = init.headers.Authorization;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const ok = await apiRequest("/places/paged", {
      params: { q: "museu", state: "SP", city: "", page: 0, size: 12 },
    });
    assert.deepEqual(ok, { ok: true });
    assert.equal(capturedUrl, "http://localhost:8081/places/paged?q=museu&state=SP&page=0&size=12");
    assert.equal(capturedAuth, "Bearer jwt-token-test");

    for (const [status, expectedMsg] of [
      [401, "Sessão inválida"],
      [403, "Sem permissão"],
      [404, "Não encontrado"],
      [409, "Registro duplicado"],
    ]) {
      globalThis.fetch = async () =>
        new Response(JSON.stringify({ message: expectedMsg }), {
          status,
          headers: { "content-type": "application/json" },
        });
      await assert.rejects(
        () => apiRequest("/auth/me", { skipUnauthorizedEvent: true }),
        (err) => err instanceof ApiError && err.status === status && err.message === expectedMsg
      );
    }
  } finally {
    clearStoredToken();
    globalThis.fetch = originalFetch;
  }
});

test("viacep helpers normalize digits, format CEP, and reject invalid CEP input", async () => {
  assert.equal(normalizeCepDigits("01310-100"), "01310100");
  assert.equal(formatCep("01310100"), "01310-100");
  await assert.rejects(() => fetchAddressByCep("123"), /8 dígitos/);

  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ logradouro: "Av. Paulista", bairro: "Bela Vista", localidade: "São Paulo", uf: "SP" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    const addr = await fetchAddressByCep("01310100");
    assert.deepEqual(addr, {
      cep: "01310-100",
      address: "Av. Paulista - Bela Vista",
      city: "São Paulo",
      state: "SP",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("exploreHelpers sort, theme-map, format price, and group places into category rails", () => {
  assert.equal(resolveCategoryTheme("Praias & Litoral").key, "praias");
  assert.equal(resolveCategoryTheme("Natureza & Ecoturismo").key, "natureza");

  const sample = [
    { id: 1, name: "Zoológico", categoryName: "Natureza", price: "BARATO", estimatedCost: 30, averageRating: 4.1, reviewCount: 5 },
    { id: 2, name: "Acervo Central", categoryName: "Arte & Museus", price: "GRATUITO", estimatedCost: 0, averageRating: 4.9, reviewCount: 12 },
  ];
  assert.equal(formatPlacePrice(sample[1]), "Gratuito");
  assert.equal(formatPlacePrice(sample[0]), "R$ 30");
  assert.deepEqual(sortExplorarPlaces(sample, "nota").map((p) => p.id), [2, 1]);
  assert.deepEqual(sortExplorarPlaces(sample, "az").map((p) => p.id), [2, 1]);
  assert.deepEqual(sortExplorarPlaces(sample, "free").map((p) => p.id), [2, 1]);
  assert.equal(groupPlacesIntoRails(sample).length, 2);
});

test("adminMetrics compute KPIs and escape CSV values accurately", () => {
  const stats = computeAdminStats({
    places: [
      { id: 1, name: "Museu \"Central\", SP", city: "São Paulo", state: "SP", status: "APROVADO", categoryName: "Arte", averageRating: 4.8, reviewCount: 10 },
      { id: 2, name: "Parque", city: "Recife", state: "PE", status: "EM_AVALIACAO", categoryName: "Natureza", averageRating: 0, reviewCount: 0 },
    ],
    users: [
      { id: 1, name: "Admin", email: "a@rc.com", role: "ADMIN", nativeRequested: false },
      { id: 2, name: "Ana", email: "ana@rc.com", role: "USUARIO", nativeRequested: true },
    ],
    categories: [{ id: 1 }, { id: 2 }],
    feedbacks: [{ id: 1 }],
  });

  assert.equal(stats.totalPlaces, 2);
  assert.equal(stats.pendingPlaces, 1);
  assert.equal(stats.approvedPlaces, 1);
  assert.equal(stats.nativeRequests, 1);
  assert.equal(stats.totalFeedbacks, 1);

  const placesCsv = buildPlacesCsv([
    { id: 1, name: "Museu \"Central\", SP", city: "São Paulo", state: "SP", status: "APROVADO", price: "GRATUITO", averageRating: 4.8, reviewCount: 10 },
  ]);
  assert.match(placesCsv, /"Museu ""Central"", SP"/);
  const usersCsv = buildUsersCsv([{ id: 2, name: "Ana", email: "ana@rc.com", role: "USUARIO", nativeRequested: true }]);
  assert.match(usersCsv, /2,Ana,ana@rc\.com,USUARIO,,sim/);

  assert.deepEqual(
    stats.roleBreakdown.map((r) => [r.label, r.value]),
    [
      ["Viajantes", 1],
      ["Nativos", 0],
      ["Administradores", 1],
    ]
  );

  const timeline = computeActivityTimeline({
    places: [
      { dateCreate: "2026-11-28T10:00:00Z" },
      { dateCreate: "2026-11-28T15:00:00Z" },
      { dateCreate: "2026-10-01T10:00:00Z" },
    ],
    feedbacks: [{ createdAt: "2026-11-28T18:00:00Z" }],
    daysWindow: 7,
    referenceDate: new Date("2026-11-30T12:00:00Z"),
  });
  assert.equal(timeline.length, 1);
  assert.equal(timeline[0].places, 2);
  assert.equal(timeline[0].feedbacks, 1);
});

test("localHours parses business hours, countdowns, and HH:MM formatting", () => {
  assert.equal(formatMinutesToHHMM(570), "09:30");
  assert.equal(formatCountdown(3661), "01:01:01");

  const wednesdayNoon = new Date("2026-11-25T12:00:00");
  const openInfo = parseBusinessHours("Terça a Domingo, 09:00 às 18:00", wednesdayNoon);
  assert.equal(openInfo.parsed, true);
  assert.equal(openInfo.isOpen, true);
  assert.equal(openInfo.scheduleRows.length, 7);
  assert.equal(openInfo.scheduleRows[1].closed, true); // Segunda closed
  assert.equal(openInfo.scheduleRows[3].isToday, true); // Quarta open

  const day24h = parseBusinessHours("Aberto 24 horas", wednesdayNoon);
  assert.equal(day24h.is24h, true);
  assert.equal(day24h.isOpen, true);
});

test("brazilMapData resolves UF regions, divider SVG masks, and budget presets", () => {
  assert.equal(getRegionForUf("BA"), "ne");
  assert.equal(getRegionForUf("SP"), "lit");
  assert.equal(getRegionForUf("RS"), "sul");
  assert.equal(getRegionForUf("AM"), "norte");
  assert.equal(getRegionForUf("MG"), "centro");
  assert.equal(getRegionForUf("XX"), null);

  assert.match(buildDividerMaskUrl("peaks"), /^url\("data:image\/svg\+xml,/);
  assert.deepEqual(BUDGET_PRESETS["Econômico"], [80, 60, 30, 20]);
});

test("validatePlacePhotos enforces 1 to 5 photos, allowed types and 5MB limit", async () => {
  const { validatePlacePhotos, orderWithCover, MAX_PLACE_PHOTOS } = await import("../src/utils/placePhotos.js");
  const foto = (name = "a.jpg", type = "image/jpeg", size = 1000) => ({ name, type, size });
  const fotos = (n) => Array.from({ length: n }, (_, i) => foto(`f${i}.jpg`));

  assert.equal(MAX_PLACE_PHOTOS, 5);
  assert.match(validatePlacePhotos([], 0), /pelo menos 1 foto/);
  assert.equal(validatePlacePhotos(fotos(1), 0), "");
  assert.equal(validatePlacePhotos(fotos(5), 0), "");
  assert.match(validatePlacePhotos(fotos(6), 0), /no máximo 5 fotos/);
  assert.match(validatePlacePhotos(fotos(3), 3), /já tem 3; envie no máximo 2/);
  assert.equal(validatePlacePhotos([], 2), "", "edição sem fotos novas mantém as existentes");
  assert.match(validatePlacePhotos([foto("doc.pdf", "application/pdf")], 0), /JPG, PNG ou WEBP/);
  assert.match(validatePlacePhotos([foto("big.png", "image/png", 6 * 1024 * 1024)], 0), /mais de 5 MB/);

  const ordered = orderWithCover(["a", "b", "c"], 2);
  assert.deepEqual(ordered, ["c", "a", "b"], "a capa escolhida vai para a primeira posição");
  assert.deepEqual(orderWithCover(["a", "b"], 0), ["a", "b"]);
});

test("buildActivityTimeline ordena as atividades do usuário da mais recente para a mais antiga", async () => {
  const { buildActivityTimeline } = await import("../src/components/AccountModal/accountActivity.js");
  const timeline = buildActivityTimeline({
    trips: [{ id: 1, destination: "Salvador", startDate: "2026-12-10", endDate: "2026-12-12", dateCreate: "2026-12-01T10:00:00" }],
    favorites: [{ locId: 7, placeName: "MASP", dateCreate: "2026-12-03T09:00:00" }],
    feedbacks: [{ id: 3, placeName: "Pelourinho", assessment: 4.5, dateCreate: "2026-12-02T08:00:00" }],
    reports: [{ id: 9, placeName: "MASP", status: "ABERTA", dateCreate: null }],
  });
  assert.deepEqual(timeline.map((item) => item.kind), ["favorito", "avaliacao", "viagem", "denuncia"]);
  assert.equal(timeline[1].text, "Avaliou Pelourinho com nota 4.5");
  assert.equal(timeline[3].text, "Denunciou MASP (aberta)");
});
