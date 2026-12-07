import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

let server, Catalog, FilterBar, media, service;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
  Catalog = (await server.ssrLoadModule("/src/features/explorar/ExploreCatalog.jsx")).default;
  FilterBar = (await server.ssrLoadModule("/src/features/explorar/ExploreFilterBar.jsx")).default;
  media = await server.ssrLoadModule("/src/features/explorar/exploreMedia.js");
  service = (await server.ssrLoadModule("/src/services/placesService.js")).placesService;
});
after(async () => { await server?.close(); });

test("paged requests send global sort and every filter, preserving server order", async () => {
  const original = globalThis.fetch;
  const content = [{ id: 9, name: "Z with photo" }, { id: 1, name: "A without photo" }];
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    assert.equal(url.pathname, "/places/paged");
    for (const [key, value] of Object.entries({ q: "Museu", city: "Salvador", state: "BA", catId: "2", price: "GRATUITO", sort: "az", page: "1", size: "12" })) {
      assert.equal(url.searchParams.get(key), value);
    }
    return new Response(JSON.stringify({ content, totalElements: 24 }), { headers: { "Content-Type": "application/json" } });
  };
  try {
    const result = await service.getPagedPlaces({ q: "Museu", city: "Salvador", state: "BA", catId: 2, price: "GRATUITO", sort: "az", page: 1, size: 12 });
    assert.deepEqual(result.content, content);
  } finally { globalThis.fetch = original; }
});

test("catalog renders server order and keeps bounded pagination with 178 pages", () => {
  const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Catalog, {
    places: [{ id: 9, name: "Z with photo", images: [{ url: "https://thumb.wikimedia.org/photo.jpg" }] }, { id: 1, name: "A without photo" }],
    pageInfo: { number: 80, totalPages: 178, totalElements: 2133 },
    favoriteIds: [], hasActiveFilters: true, showAllGrid: true,
  })));
  assert.ok(html.indexOf("Z with photo") < html.indexOf("A without photo"));
  assert.ok(html.includes("Paginação do catálogo"));
  const pageButtons = (html.match(/class="exp-page-btn"/g) || []).length;
  assert.ok(pageButtons > 3 && pageButtons < 12);
  assert.ok(html.includes("A without photo"));
});

test("pending photographs stay out of public gallery and category fallback stays available", () => {
  const place = { categoryName: "Gastronomia & Sabores", images: [{ url: "/uploads/places/1/pending.jpg", pending: true }] };
  assert.deepEqual(media.getPlaceGalleryUrls(place), [media.getExploreFallbackImage(place.categoryName)]);
  const publicPhoto = "https://thumb.wikimedia.org/wikipedia/commons/photo.jpg";
  assert.deepEqual(media.getPlaceGalleryUrls({ ...place, images: [{ url: publicPhoto, pending: false }] }), [publicPhoto]);
});

test("sort controls describe the full catalog and retain all existing options", () => {
  const html = renderToStaticMarkup(createElement(FilterBar, { filters: {}, sortBy: "az", categories: [] }));
  assert.ok(html.includes('aria-label="Ordenar resultados"'));
  assert.ok(!html.includes("página atual"));
  for (const label of ["Melhor avaliados", "A a Z", "Gratuitos primeiro"]) assert.ok(html.includes(label));
});
