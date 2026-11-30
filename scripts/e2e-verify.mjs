import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { launchCdpBrowser, sleep } from "./cdp-browser.mjs";

const baseUrl = (process.env.E2E_BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");
const apiUrl = (process.env.E2E_API_URL || "http://localhost:8081").replace(/\/+$/, "");

const adminEmail = process.env.E2E_ADMIN_EMAIL || "";
const adminPassword = process.env.E2E_ADMIN_PASSWORD || "";
const userEmail = process.env.E2E_USER_EMAIL || "";
const userPassword = process.env.E2E_USER_PASSWORD || "";

if (!adminEmail || !adminPassword || !userEmail || !userPassword) {
  console.error(
    "Missing required E2E credential environment variables:\n" +
      "  E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD, E2E_USER_EMAIL, E2E_USER_PASSWORD\n" +
      "See docs/TESTING_AND_QA.md and .env.e2e.example for setup instructions."
  );
  process.exit(1);
}

const assert = (cond, msg) => {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
};

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rc-e2e-assets-"));
const validPngPath = path.join(tmpDir, "e2e-sample.png");
const validPngBytes = Buffer.from(
  "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8cfc000000301010018dd8d200000000049454e44ae426082",
  "hex"
);
fs.writeFileSync(validPngPath, validPngBytes);

const pendingRequests = new Map();
const networkLog = [];
const consoleErrors = [];

const browser = await launchCdpBrowser({
  onNetworkRequest: ({ requestId, request }) => {
    pendingRequests.set(requestId, { url: request.url, method: request.method });
  },
  onNetworkResponse: ({ requestId, response }) => {
    const req = pendingRequests.get(requestId);
    if (req && req.url.startsWith(apiUrl)) {
      networkLog.push({ method: req.method, url: req.url, status: response.status });
    }
  },
  onConsoleError: (text) => {
    consoleErrors.push(text);
  },
});

const ts = Date.now();
const testUserEmail = `e2e.${ts}@rotacultural.test`;
const testUserPassword = `E2ePass!${ts}`;
let createdUserId = null;
let createdPlaceId = null;
let adminToken = "";

try {
  await browser.setViewport({ width: 1440, height: 900, mobile: false });

  const results = [];
  const runScenario = async (id, label, fn) => {
    await fn();
    results.push({ id, label, status: "PASS" });
  };

  const navigateAndWait = async (urlPath, ms = 1200) => {
    await browser.navigate(`${baseUrl}${urlPath}`, ms);
  };

  // 1. Home & navigation
  await runScenario(1, "Home, navigation & accessibility baseline", async () => {
    await navigateAndWait("/");
    const text = await browser.waitForText("Explorar");
    assert(text.length > 500, "Home content rendered");
    const overflow = await browser.collectOverflowMetrics(1440);
    assert(!overflow.hasHorizontalOverflow, `Home desktop overflow: ${JSON.stringify(overflow)}`);
    const a11y = await browser.collectA11yMetrics();
    assert(a11y.hasMain && a11y.hasHeader && a11y.hasNav && a11y.h1Count >= 1, `Home landmarks: ${JSON.stringify(a11y)}`);
    assert(a11y.missingImgAlts.length === 0, `Missing img alt on Home: ${a11y.missingImgAlts.join(", ")}`);
    assert(a11y.brokenImages.length === 0, `Broken images on Home: ${a11y.brokenImages.join(", ")}`);
  });

  // 2. Explorar catalog & city filter
  await runScenario(2, "Explorar catalog, city filter & accessibility", async () => {
    networkLog.length = 0;
    await navigateAndWait("/explorar");
    await browser.waitForText("Catálogo Cultural Verificado");
    const pagedCalls = networkLog.filter((r) => r.url.includes("/places/paged"));
    assert(pagedCalls.length >= 1 && pagedCalls[0].status === 200, "Explorar called GET /places/paged -> 200");

    await browser.evalExpr(`(() => {
      const inp = document.querySelector('.exp-fb__city');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(inp, 'Salvador');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await sleep(700);
    const filteredCalls = networkLog.filter((r) => r.url.includes("/places/paged") && r.url.includes("city=Salvador"));
    assert(filteredCalls.length >= 1 && filteredCalls[0].status === 200, "City filter triggered GET /places/paged?city=Salvador");
    const a11y = await browser.collectA11yMetrics();
    assert(a11y.hasMain && a11y.h1Count >= 1 && a11y.missingImgAlts.length === 0, `Explorar a11y: ${JSON.stringify(a11y)}`);
  });

  // 3. Backend pagination contract check
  await runScenario(3, "Catalog pagination response contract", async () => {
    const pageResp = await fetch(`${apiUrl}/places/paged?page=0&size=2`).then((r) => r.json());
    assert(typeof pageResp.totalElements === "number" && pageResp.totalPages >= 1, "GET /places/paged returns Page metadata");
  });

  // 4. Direct /local/:id opening without full /places list dependency
  await runScenario(4, "Direct Place Detail (/local/1), #styleP & accessibility", async () => {
    networkLog.length = 0;
    await navigateAndWait("/local/1");
    await browser.waitForText("Quando visitar");
    const getByIdCalls = networkLog.filter((r) => r.method === "GET" && r.url.endsWith("/places/1"));
    const allListCalls = networkLog.filter((r) => r.method === "GET" && r.url.endsWith("/places"));
    const hasStylePanel = await browser.evalExpr("Boolean(document.querySelector('#styleP') && document.querySelector('#toTop'))");
    assert(getByIdCalls.length === 1 && getByIdCalls[0].status === 200, "Direct GET /places/1 -> 200");
    assert(allListCalls.length === 0, "Did NOT fetch unpaged /places when opening /local/1");
    assert(hasStylePanel, "Local page renders #styleP and #toTop");
    const a11y = await browser.collectA11yMetrics();
    assert(a11y.hasMain && a11y.h1Count >= 1 && a11y.missingImgAlts.length === 0, `Local a11y: ${JSON.stringify(a11y)}`);
  });

  // 5. Login (401 negative check, valid session reload, logout)
  await runScenario(5, "Login (401 handling, valid session reload, logout)", async () => {
    await navigateAndWait("/");
    await browser.waitForText("Entrar");
    await browser.evalExpr(`document.querySelectorAll('header button').forEach((b) => { if (b.textContent.trim() === 'Entrar') b.click(); })`);
    await browser.waitForSelector('.rc-modal input[type="email"]');

    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const email = document.querySelector('.rc-modal input[type="email"]');
      const pass = document.querySelector('.rc-modal input[type="password"]');
      setter.call(email, ${JSON.stringify(userEmail)}); email.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(pass, 'InvalidPasswordFor401Test'); pass.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.rc-modal form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(800);
    const errText = await browser.evalExpr("document.querySelector('.rc-modal__alert--error')?.innerText || ''");
    assert(errText.length > 0, "Invalid login displays error message");

    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const pass = document.querySelector('.rc-modal input[type="password"]');
      setter.call(pass, ${JSON.stringify(userPassword)}); pass.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.rc-modal form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(900);
    const hasToken = await browser.evalExpr("Boolean(localStorage.getItem('rc_token'))");
    assert(hasToken, "Valid login stored JWT in localStorage");

    networkLog.length = 0;
    await navigateAndWait("/");
    assert(networkLog.some((r) => r.url.endsWith("/auth/me") && r.status === 200), "Reload hydrated session via GET /auth/me");

    await browser.evalExpr(`document.querySelector('header .button-account')?.click()`);
    await sleep(300);
    await browser.evalExpr(`document.querySelectorAll('.rc-modal button').forEach((b) => { if (b.textContent.trim() === 'Sair') b.click(); })`);
    await sleep(300);
    const tokenAfterLogout = await browser.evalExpr("localStorage.getItem('rc_token')");
    assert(!tokenAfterLogout, "Logout cleared JWT token");
  });

  // 6. Signup with requestNative + route protection as USUARIO
  await runScenario(6, "Register with requestNative + Protected routes check", async () => {
    await navigateAndWait("/admin");
    await browser.waitForText("Acesso restrito a administradores");
    await navigateAndWait("/comunidade");
    await browser.waitForText("Entre na comunidade");

    await browser.evalExpr(`document.querySelectorAll('header button').forEach((b) => { if (b.textContent.trim() === 'Cadastrar') b.click(); })`);
    await browser.waitForSelector(".rc-modal form input");
    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const inputs = document.querySelectorAll('.rc-modal form input');
      setter.call(inputs[0], 'E2E Viajante'); inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[1], ${JSON.stringify(testUserEmail)}); inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[2], '01310-100'); inputs[2].dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[3], ${JSON.stringify(testUserPassword)}); inputs[3].dispatchEvent(new Event('input', { bubbles: true }));
      inputs[4].click();
      document.querySelector('.rc-modal form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(1200);
    const token = await browser.evalExpr("localStorage.getItem('rc_token')");
    assert(Boolean(token), "Signup + auto-login succeeded");
    const me = await fetch(`${apiUrl}/auth/me`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json());
    assert(me.role === "USUARIO" && me.nativeRequested === true, "Signup created USUARIO with nativeRequested=true");
    createdUserId = me.id;

    await navigateAndWait("/admin");
    await browser.waitForText("Permissão insuficiente");
    const gateA11y = await browser.collectA11yMetrics();
    assert(gateA11y.hasMain && gateA11y.h1Count >= 1, `Admin gate a11y: ${JSON.stringify(gateA11y)}`);
  });

  // 7. Favorites persistence on /local/1
  await runScenario(7, "Favorites persistence on /local/1", async () => {
    await navigateAndWait("/local/1");
    await browser.waitForText("Quando visitar");
    networkLog.length = 0;
    await browser.evalExpr(`document.querySelectorAll('#topo button').forEach((b) => { if (b.textContent.includes('Favoritar')) b.click(); })`);
    await sleep(700);
    assert(networkLog.some((r) => r.method === "POST" && r.url.endsWith("/favorites") && r.status === 201), "POST /favorites -> 201");
    await navigateAndWait("/local/1");
    await browser.waitForText("Favoritado");
    await browser.evalExpr(`document.querySelectorAll('#topo button').forEach((b) => { if (b.textContent.includes('Favoritado')) b.click(); })`);
    await sleep(700);
    assert(networkLog.some((r) => r.method === "DELETE" && r.url.includes("/favorites/place/1") && r.status === 204), "DELETE /favorites/place/1 -> 204");
  });

  // 8. Feedbacks CRUD (create, 409 conflict, edit, delete)
  await runScenario(8, "Feedbacks CRUD (create, 409 conflict, edit, delete)", async () => {
    const token = await browser.evalExpr("localStorage.getItem('rc_token')");
    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      const ta = document.querySelector('#avaliacoes textarea');
      setter.call(ta, 'Experiência excelente validada no E2E!');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#avaliacoes form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(900);
    const fbs = await fetch(`${apiUrl}/feedbacks/place/1`).then((r) => r.json());
    const mine = fbs.find((f) => f.userId === createdUserId);
    assert(Boolean(mine), "POST /feedbacks persisted new review");

    const dupRes = await fetch(`${apiUrl}/feedbacks`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ locId: 1, assessment: 5, commentary: "Dup" }),
    });
    assert(dupRes.status === 409, "Duplicate feedback returned 409");

    await browser.waitForText("Editar sua avaliação");
    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      const ta = document.querySelector('#avaliacoes textarea');
      setter.call(ta, 'Experiência excelente atualizada no E2E!');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#avaliacoes form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(900);
    const updated = (await fetch(`${apiUrl}/feedbacks/place/1`).then((r) => r.json())).find((f) => f.id === mine.id);
    assert(updated?.commentary?.includes("atualizada"), "PUT /feedbacks/:id updated commentary");

    await browser.evalExpr(`document.querySelectorAll('#avaliacoes button').forEach((b) => { if (b.textContent.trim() === 'Excluir avaliação') b.click(); })`);
    await sleep(900);
    const remaining = await fetch(`${apiUrl}/feedbacks/place/1`).then((r) => r.json());
    assert(!remaining.some((f) => f.id === mine.id), "DELETE /feedbacks/:id removed review");
  });

  // 9. Roteiros CRUD + UF SVG map + analog clock + simulation
  await runScenario(9, "Roteiros (UF map, v4 wizard, generate, persist, edit stop, clock, delete trip)", async () => {
    await navigateAndWait("/roteiros");
    await browser.waitForText("Para onde");
    await browser.evalExpr(`document.querySelector('#brmap .uf[data-u="BA"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
    await sleep(250);
    const baReg = await browser.evalExpr("document.querySelector('#topo')?.getAttribute('data-reg')");
    assert(baReg === "ne", "Clicking BA on SVG map updates regional theme to NE");

    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const inp = document.querySelector('#custom-destination');
      setter.call(inp, 'São Paulo');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await sleep(300);
    networkLog.length = 0;
    await browser.evalExpr(`document.querySelectorAll('#gerar button').forEach((b) => { if (b.textContent.includes('Gerar e salvar roteiro')) b.click(); })`);
    await browser.waitForText("Orçamento planejado", 9000);
    assert(networkLog.some((r) => r.method === "POST" && r.url.endsWith("/trip") && r.status === 201), "POST /trip -> 201");
    assert(networkLog.some((r) => r.method === "POST" && r.url.includes("/itineraries/generate/") && r.status === 201), "POST /itineraries/generate -> 201");

    const hasClock = await browser.evalExpr("Boolean(document.querySelector('#rhor .adial') && document.querySelector('#rhor .b24'))");
    assert(hasClock, "Roteiros results render analog SVG clock and 24h bar");
    const a11y = await browser.collectA11yMetrics();
    assert(a11y.hasMain && a11y.h1Count >= 1 && a11y.missingImgAlts.length === 0, `Roteiros a11y: ${JSON.stringify(a11y)}`);

    await browser.evalExpr(`document.querySelectorAll('#rmapa button').forEach((b) => { if (b.textContent.includes('Simular')) b.click(); })`);
    await sleep(300);
    const simActive = await browser.evalExpr("document.body.innerText.includes('Pausar simulação')");
    assert(simActive, "Day simulation toggle activated");

    await browser.evalExpr(`document.querySelectorAll('#rdias .day-item button').forEach((b) => { if (b.textContent.trim() === 'Editar parada') b.click(); })`);
    await sleep(250);
    await browser.evalExpr(`(() => {
      const form = document.querySelector('.itinerary-item-edit');
      const txt = form.querySelector('input[type="text"]');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(txt, 'Parada editada E2E');
      txt.dispatchEvent(new Event('input', { bubbles: true }));
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(900);
    assert(networkLog.some((r) => r.method === "PUT" && r.url.includes("/itineraries/") && r.status === 200), "PUT /itineraries/:id -> 200");

    await browser.evalExpr(`window.confirm = () => true; document.querySelector('#meus-roteiros-salvos button[aria-label^="Excluir viagem"]')?.click();`);
    await sleep(900);
    assert(networkLog.some((r) => r.method === "DELETE" && r.url.includes("/trip/") && r.status === 204), "DELETE /trip/:id -> 204");
  });

  // Promote E2E user to NATIVO using configured admin credentials
  adminToken = (
    await fetch(`${apiUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    }).then((r) => r.json())
  ).token;

  await fetch(`${apiUrl}/user/${createdUserId}/role`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ role: "NATIVO" }),
  });

  // 10. Place create + multipart image upload + preview + edit as NATIVO
  await runScenario(10, "Place create + Image upload + Preview + Edit as NATIVO", async () => {
    const nativoToken = (
      await fetch(`${apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testUserEmail, password: testUserPassword }),
      }).then((r) => r.json())
    ).token;

    await browser.evalExpr(`localStorage.setItem('rc_token', ${JSON.stringify(nativoToken)})`);
    await navigateAndWait("/local/1");
    await browser.waitForText("Quando visitar");

    await browser.evalExpr(`document.querySelector('header .button-account')?.click()`);
    await sleep(300);
    await browser.evalExpr(`document.querySelectorAll('.rc-account__tab').forEach((b) => { if (b.textContent.includes('Meus locais')) b.click(); })`);
    await sleep(500);
    await browser.evalExpr(`document.querySelectorAll('.rc-modal button').forEach((b) => { if (b.textContent.includes('Cadastrar local')) b.click(); })`);
    await sleep(300);

    const doc = await browser.send("DOM.getDocument", { depth: -1 });
    const fileInputNode = await browser.send("DOM.querySelector", {
      nodeId: doc.root.nodeId,
      selector: ".rc-modal input[type='file']",
    });
    await browser.send("DOM.setFileInputFiles", {
      nodeId: fileInputNode.nodeId,
      files: [validPngPath],
    });
    await sleep(400);
    const hasPreview = await browser.evalExpr("Boolean(document.querySelector('.rc-modal img[alt^=\"Prévia de\"]'))");
    assert(hasPreview, "ImageFilePreviews rendered local PNG thumbnail preview");

    networkLog.length = 0;
    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const taSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      const f = document.querySelector('.rc-modal form');
      const inputs = f.querySelectorAll('input:not([type="file"])');
      setter.call(inputs[0], 'Espaço Cultural E2E ${ts}'); inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
      const desc = f.querySelector('textarea');
      taSetter.call(desc, 'Local cultural criado no teste E2E automatizado.'); desc.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[2], 'Av. Teste, 100'); inputs[2].dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[3], 'Campinas'); inputs[3].dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[4], 'SP'); inputs[4].dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(inputs[5], '09h às 18h'); inputs[5].dispatchEvent(new Event('input', { bubbles: true }));
      f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(1600);
    assert(networkLog.some((r) => r.method === "POST" && r.url.endsWith("/places") && r.status === 201), "POST /places -> 201");
    assert(networkLog.some((r) => r.method === "POST" && r.url.includes("/images") && r.status === 201), "POST /places/:id/images -> 201");

    const myPlaces = await fetch(`${apiUrl}/places/my`, { headers: { Authorization: `Bearer ${nativoToken}` } }).then((r) => r.json());
    const created = myPlaces.find((p) => p.name.includes(`E2E ${ts}`));
    assert(created && created.status === "EM_AVALIACAO" && created.images?.length === 1, "Place persisted EM_AVALIACAO with uploaded image");
    createdPlaceId = created.id;

    networkLog.length = 0;
    await navigateAndWait(`/local/${createdPlaceId}`);
    await browser.waitForText(`Espaço Cultural E2E ${ts}`);
    const imgOk = await browser.evalExpr("Array.from(document.querySelectorAll('img')).some((img) => img.src.includes('/uploads/places/') && img.complete && img.naturalWidth > 0)");
    assert(imgOk, "Uploaded /uploads/places image rendered with HTTP 200 and naturalWidth > 0");

    await browser.evalExpr(`document.querySelectorAll('button').forEach((b) => { if (b.textContent.includes('Editar local e fotos')) b.click(); })`);
    await browser.waitForSelector(".ldlg form.lform textarea");
    await browser.evalExpr(`(() => {
      const taSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      const modalForm = document.querySelector('.ldlg form.lform');
      const desc = modalForm.querySelector('textarea');
      taSetter.call(desc, 'Local cultural atualizado via Editar local e fotos.'); desc.dispatchEvent(new Event('input', { bubbles: true }));
      modalForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(900);
    assert(networkLog.some((r) => r.method === "PUT" && r.url.endsWith(`/places/${createdPlaceId}`) && r.status === 200), "PUT /places/:id -> 200");
  });

  // 11. Admin moderation, category CRUD, reports, responsiveness across all 7 tabs & 3 viewports, accessibility
  const adminTabOverflowReport = [];
  await runScenario(11, "Admin moderation, category CRUD, reports & 7-tab responsive/a11y audit", async () => {
    await browser.evalExpr(`localStorage.setItem('rc_token', ${JSON.stringify(adminToken)})`);
    await navigateAndWait("/admin");
    await browser.waitForText("Total de locais");
    await browser.waitForText("Usuários por perfil");

    // Moderate created place in Locais tab
    await browser.evalExpr(`document.querySelectorAll('#admin-sidebar-nav button').forEach((b) => { if (b.textContent.includes('Locais')) b.click(); })`);
    await sleep(500);
    await browser.waitForText(`Espaço Cultural E2E ${ts}`);

    networkLog.length = 0;
    await browser.evalExpr(`(() => {
      const items = [...document.querySelectorAll('.adm-item')];
      const target = items.find((el) => el.textContent.includes('E2E ${ts}'));
      [...(target?.querySelectorAll('button') || [])].find((b) => b.textContent.trim() === 'Rejeitar')?.click();
    })()`);
    await browser.waitForSelector(".adm-modal textarea");
    await browser.evalExpr(`(() => {
      const taSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      const ta = document.querySelector('.adm-modal textarea');
      taSetter.call(ta, 'Ajuste E2E de horário antes da aprovação.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.adm-modal form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await browser.waitForText("atualizado para REJEITADO", 8000);
    assert(networkLog.some((r) => r.method === "PATCH" && r.url.includes(`/places/${createdPlaceId}/status`) && r.status === 200), "PATCH /places/:id/status rejected");

    await browser.evalExpr(`document.querySelectorAll('.adm-chip').forEach((b) => { if (b.textContent.trim() === 'Rejeitados') b.click(); })`);
    await browser.waitForSelector(".adm-item .adm-btn--approve:not([disabled])", 6000);
    networkLog.length = 0;
    await browser.evalExpr(`(() => {
      const items = [...document.querySelectorAll('.adm-item')];
      const target = items.find((el) => el.textContent.includes('E2E ${ts}'));
      target?.querySelector('.adm-btn--approve')?.click();
    })()`);
    await browser.waitForText("atualizado para APROVADO", 8000);
    assert(networkLog.some((r) => r.method === "PATCH" && r.url.includes(`/places/${createdPlaceId}/status`) && r.status === 200), "PATCH /places/:id/status approved");

    // Category create + inline rename + cleanup
    await browser.evalExpr(`document.querySelectorAll('#admin-sidebar-nav button').forEach((b) => { if (b.textContent.includes('Categorias')) b.click(); })`);
    await sleep(400);
    const catName = `CatE2E_${ts}`;
    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const inp = document.querySelector('.adm-toolbar input[type="text"]');
      setter.call(inp, ${JSON.stringify(catName)});
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.adm-toolbar').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(800);
    assert(networkLog.some((r) => r.method === "POST" && r.url.endsWith("/categories") && r.status === 201), "POST /categories -> 201");

    await browser.evalExpr(`(() => {
      const items = [...document.querySelectorAll('.adm-item')];
      const target = items.find((el) => el.textContent.includes(${JSON.stringify(catName)}));
      target?.querySelectorAll('button').forEach((b) => { if (b.textContent.trim() === 'Renomear') b.click(); });
    })()`);
    await sleep(250);
    const catRenamed = `${catName}_R`;
    await browser.evalExpr(`(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const inp = document.querySelector('.adm-item input[type="text"]');
      setter.call(inp, ${JSON.stringify(catRenamed)});
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.adm-item .adm-btn--approve')?.click();
    })()`);
    await sleep(800);
    assert(networkLog.some((r) => r.method === "PUT" && r.url.includes("/categories/") && r.status === 200), "PUT /categories/:id -> 200");

    const cats = await fetch(`${apiUrl}/categories`).then((r) => r.json());
    const tempCat = cats.find((c) => c.name === catRenamed || c.name === catName);
    if (tempCat) {
      await fetch(`${apiUrl}/categories/${tempCat.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }

    // Check ALL 7 Admin tabs at Desktop (1440), Tablet (768), and Mobile (390)
    const adminTabs = ["Visão geral", "Locais", "Usuários e Nativos", "Categorias", "Avaliações", "Denúncias", "Relatórios"];
    const adminViewports = [
      { label: "desktop", width: 1440, height: 900, mobile: false },
      { label: "tablet", width: 768, height: 1024, mobile: false },
      { label: "mobile", width: 390, height: 844, mobile: true },
    ];

    for (const vp of adminViewports) {
      await browser.setViewport(vp);
      await sleep(250);
      for (const tabLabel of adminTabs) {
        await browser.evalExpr(`document.querySelectorAll('#admin-sidebar-nav button').forEach((b) => { if (b.textContent.includes(${JSON.stringify(tabLabel)})) b.click(); })`);
        await sleep(220);
        const overflow = await browser.collectOverflowMetrics(vp.width, vp.mobile);
        const a11y = await browser.collectA11yMetrics();
        adminTabOverflowReport.push({
          viewport: `${vp.label} (${vp.width}x${vp.height})`,
          tab: tabLabel,
          clientWidth: overflow.clientWidth,
          scrollWidth: overflow.scrollWidth,
          visualViewportWidth: overflow.visualViewportWidth,
          overflowingCount: overflow.overflowingElements.length,
          hasHorizontalOverflow: overflow.hasHorizontalOverflow,
          unlabeledControls: a11y.unlabeledControls.length,
        });
        assert(
          !overflow.hasHorizontalOverflow,
          `Admin overflow on ${vp.label} tab "${tabLabel}": ${JSON.stringify(overflow)}`
        );
        assert(
          a11y.hasMain && a11y.h1Count >= 1 && a11y.unlabeledControls.length === 0,
          `Admin a11y failure on ${vp.label} tab "${tabLabel}": ${JSON.stringify(a11y)}`
        );
      }
    }
  });

  // 12. Comunidade mobile & accessibility check
  await runScenario(12, "Comunidade headings, mobile & accessibility check", async () => {
    await browser.setViewport({ width: 390, height: 844, mobile: true });
    await navigateAndWait("/comunidade");
    await browser.waitForText("Área demonstrativa");
    const commTextCheck = await browser.evalExpr(
      "document.body.innerText.includes('Blogs da comunidade') && !document.body.innerText.includes('Blogs dacomunidade')"
    );
    assert(commTextCheck, "Comunidade headings preserve spacing around highlights");
    const overflow = await browser.collectOverflowMetrics(390);
    assert(!overflow.hasHorizontalOverflow, `Comunidade mobile overflow: ${JSON.stringify(overflow)}`);
    const a11y = await browser.collectA11yMetrics();
    assert(a11y.hasMain && a11y.h1Count >= 1 && a11y.missingImgAlts.length === 0, `Comunidade a11y: ${JSON.stringify(a11y)}`);
  });

  const unexpectedErrors = consoleErrors.filter((e) => !e.includes("401"));
  console.log(JSON.stringify({ results, adminTabOverflowReport, unexpectedErrors }, null, 2));
  assert(unexpectedErrors.length === 0, `Unexpected console errors: ${unexpectedErrors.join(" | ")}`);
} finally {
  // Always clean up E2E records from dev DB and temp files
  try {
    if (!adminToken && adminEmail && adminPassword) {
      const loginRes = await fetch(`${apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      });
      if (loginRes.ok) {
        adminToken = (await loginRes.json()).token || "";
      }
    }
    if (adminToken) {
      if (createdPlaceId) {
        await fetch(`${apiUrl}/places/${createdPlaceId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${adminToken}` },
        }).catch(() => {});
      }
      const allUsers = await fetch(`${apiUrl}/user`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []);
      for (const u of Array.isArray(allUsers) ? allUsers : []) {
        if (typeof u.email === "string" && u.email.startsWith("e2e.") && u.email.endsWith("@rotacultural.test")) {
          await fetch(`${apiUrl}/user/${u.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${adminToken}` },
          }).catch(() => {});
        }
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    await browser.close();
  }
}
