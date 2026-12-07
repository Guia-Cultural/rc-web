import { test, expect } from "@playwright/test";

const photo = "/favicon.svg";
const item = (id, name, ownPhoto) => ({
  id, name, description: "Local de teste somente na resposta simulada do navegador",
  city: "Salvador", state: "BA", country: "Brasil", catId: 1, categoryName: "Arte & Museus",
  price: "GRATUITO", images: ownPhoto ? [{ url: photo, pending: false }] : [],
  averageRating: id === 1 ? 5 : 0, reviewCount: id === 1 ? 4 : 0,
});

test.beforeEach(async ({ page }) => {
  await page.route("**/categories", route => route.fulfill({ json: [{ id: 1, name: "Arte & Museus" }] }));
  await page.route("**/places/paged?**", route => {
    const url = new URL(route.request().url());
    const number = Number(url.searchParams.get("page") || 0);
    const content = number === 0 ? [item(9, "Z com foto", true), item(1, "A sem foto", false)] : [item(2, "Sem foto segunda página", false)];
    return route.fulfill({ json: { content, number, totalPages: 178, totalElements: 2133, first: number === 0, last: false } });
  });
});

test("global sort reaches API, preserves server order and resets page", async ({ page }) => {
  await page.goto("/explorar");
  await expect(page.locator(".exp-card__title").first()).toHaveText("Z com foto");
  await page.getByRole("button", { name: "Próxima", exact: true }).click();
  await expect(page.locator(".exp-page-summary")).toHaveText("Página 2 de 178");
  const response = page.waitForRequest(r => r.url().includes("/places/paged?") && new URL(r.url()).searchParams.get("sort") === "az");
  await page.getByRole("combobox", { name: "Ordenar resultados" }).selectOption("az");
  const request = await response;
  expect(new URL(request.url()).searchParams.get("page")).toBe("0");
  await expect(page.locator(".exp-card__title").first()).toHaveText("Z com foto");
  await expect(page.locator(".exp-page-summary")).toHaveText("Página 1 de 178");
});

test("city/state/sort survive navigation away and back", async ({ page }) => {
  await page.goto("/explorar");
  await page.getByPlaceholder("Cidade (ex.: Recife)").fill("Salvador");
  await page.getByRole("combobox", { name: "Estado", exact: true }).selectOption("BA");
  await page.getByRole("combobox", { name: "Ordenar resultados" }).selectOption("free");
  await expect(page.locator(".exp-card__title").first()).toHaveText("Z com foto");
  await page.getByRole("link", { name: "Criar meu roteiro", exact: true }).click();
  await expect(page).toHaveURL(/\/roteiros/);
  await page.goBack();
  await expect(page.getByPlaceholder("Cidade (ex.: Recife)")).toHaveValue("Salvador");
  await expect(page.getByRole("combobox", { name: "Ordenar resultados" })).toHaveValue("free");
  await expect(page.getByRole("combobox", { name: "Estado", exact: true })).toHaveValue("BA");
});

for (const width of [360, 768, 1440]) {
  test(`catalog controls, logos and fallback remain usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/explorar");
    await expect(page.locator(".exp-card__title").first()).toHaveText("Z com foto");
    for (const selector of [".header__logo-img", ".footer__logo-img"]) {
      await expect(page.locator(selector)).toHaveJSProperty("complete", true);
      expect(await page.locator(selector).evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth + 1)).toBe(true);
    expect(await page.locator(".exp-page-nums button").count()).toBeLessThanOrEqual(7);
    const fallback = page.locator(".exp-card__media img").nth(1);
    expect(await fallback.getAttribute("src")).toBeTruthy();
    await page.locator(".exp-card__more").nth(1).click();
    await expect(page.locator(".exp-modal")).toBeVisible();
    const modal = page.locator(".exp-modal");
    expect(await modal.evaluate(el => el.getBoundingClientRect().width <= globalThis.innerWidth)).toBe(true);
  });
}
