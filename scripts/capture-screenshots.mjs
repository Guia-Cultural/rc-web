import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchCdpBrowser, sleep } from "./cdp-browser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const mirrorAfter = args.includes("--mirror-after");

const baseUrl = (process.env.E2E_BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");
const apiUrl = (process.env.E2E_API_URL || "http://localhost:8081").replace(/\/+$/, "");
const outDir = path.resolve(projectRoot, process.env.E2E_SCREENSHOT_DIR || "docs/screenshots/etapa2-after");
const mirrorDir = path.resolve(projectRoot, process.env.E2E_MIRROR_DIR || "docs/screenshots/after");

const adminEmail = process.env.E2E_ADMIN_EMAIL || "";
const adminPassword = process.env.E2E_ADMIN_PASSWORD || "";

fs.mkdirSync(outDir, { recursive: true });
if (mirrorAfter) {
  fs.mkdirSync(mirrorDir, { recursive: true });
}

async function loginAdminToken() {
  if (!adminEmail || !adminPassword) {
    console.warn(
      "[capture-screenshots] E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not provided; /admin screenshots will show the auth gate."
    );
    return "";
  }
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  if (!res.ok) {
    throw new Error(`Admin login failed (${res.status}) against ${apiUrl}/auth/login`);
  }
  const data = await res.json();
  return data.token || "";
}

const consoleErrors = [];
const failedRequests = [];

const browser = await launchCdpBrowser({
  onNetworkResponse: ({ response }) => {
    if (response.status >= 500) {
      failedRequests.push(`${response.status} ${response.url}`);
    }
  },
  onConsoleError: (text) => {
    consoleErrors.push(text);
  },
});

try {
  const adminToken = await loginAdminToken();
  await browser.navigate(`${baseUrl}/`, 900);
  if (adminToken) {
    await browser.evalExpr(`localStorage.setItem("rc_token", ${JSON.stringify(adminToken)});`);
  }

  const routes = [
    { name: "home", path: "/", waitSelector: "h1" },
    { name: "explorar", path: "/explorar", waitSelector: ".exp-card" },
    { name: "local", path: "/local/1", waitSelector: "#informacoes" },
    { name: "roteiros", path: "/roteiros", waitSelector: "#brmap" },
    { name: "admin", path: "/admin", waitSelector: adminToken ? ".adm-kpi" : ".adm-gate" },
    { name: "comunidade", path: "/comunidade", waitSelector: ".community-hero" },
  ];

  const viewports = [
    { label: "desktop", width: 1440, height: 900, mobile: false },
    { label: "tablet", width: 768, height: 1024, mobile: false },
    { label: "mobile", width: 390, height: 844, mobile: true },
  ];

  const report = [];
  let totalShots = 0;

  for (const route of routes) {
    for (const vp of viewports) {
      await browser.setViewport(vp);
      await browser.navigate(`${baseUrl}${route.path}`, 400);
      await browser.waitForSelector(route.waitSelector, 8000);
      await sleep(800);

      const overflow = await browser.collectOverflowMetrics(vp.width, vp.mobile);
      const layoutInfo = await browser.evalExpr(`JSON.stringify({
        bodyHeight: document.body.scrollHeight,
        textLen: (document.body.innerText || "").length,
        brokenImgs: Array.from(document.querySelectorAll("img"))
          .filter((i) => Boolean(i.getAttribute("src")) && getComputedStyle(i).display !== "none" && i.complete && i.naturalWidth === 0)
          .map((i) => i.getAttribute("src"))
      })`);
      const parsedLayout = JSON.parse(layoutInfo || "{}");

      const fileName = `${route.name}-${vp.label}.png`;
      await browser.screenshot(path.join(outDir, fileName));
      totalShots += 1;

      if (mirrorAfter && (vp.label === "desktop" || vp.label === "mobile")) {
        fs.copyFileSync(path.join(outDir, fileName), path.join(mirrorDir, fileName));
      }

      let midFile = null;
      if (vp.label === "desktop" && (parsedLayout.bodyHeight || 0) > 1500) {
        await browser.evalExpr(
          `window.scrollTo(0, Math.min(Math.round(document.body.scrollHeight * 0.42), document.body.scrollHeight - 900))`
        );
        await sleep(350);
        midFile = `${route.name}-desktop-mid.png`;
        await browser.screenshot(path.join(outDir, midFile));
        totalShots += 1;
        await browser.evalExpr("window.scrollTo(0, 0)");
      }

      report.push({
        file: fileName,
        midFile,
        url: route.path,
        viewport: `${vp.width}x${vp.height}`,
        ...overflow,
        ...parsedLayout,
      });
    }
  }

  // Interactive captures: Explorar quick modal + Local gallery lightbox
  await browser.setViewport({ width: 1440, height: 900, mobile: false });
  await browser.navigate(`${baseUrl}/explorar`, 500);
  await browser.waitForSelector(".exp-card");
  await sleep(500);
  await browser.evalExpr("document.querySelector('.exp-card')?.click()");
  await browser.waitForSelector(".exp-modal", 5000);
  await sleep(450);
  await browser.screenshot(path.join(outDir, "explorar-modal-desktop.png"));
  if (mirrorAfter) {
    fs.copyFileSync(
      path.join(outDir, "explorar-modal-desktop.png"),
      path.join(mirrorDir, "explorar-modal-desktop.png")
    );
  }
  totalShots += 1;

  await browser.navigate(`${baseUrl}/local/1`, 500);
  await browser.waitForSelector("#gal button, .gal button");
  await sleep(500);
  await browser.evalExpr("document.querySelector('#gal button, .gal button')?.click()");
  await browser.waitForSelector("#lb[open]", 5000);
  await sleep(450);
  await browser.screenshot(path.join(outDir, "local-lightbox-desktop.png"));
  if (mirrorAfter) {
    fs.copyFileSync(
      path.join(outDir, "local-lightbox-desktop.png"),
      path.join(mirrorDir, "local-lightbox-desktop.png")
    );
  }
  totalShots += 1;

  const overflowFailures = report.filter((entry) => entry.hasHorizontalOverflow);
  const brokenImages = report.filter((entry) => (entry.brokenImgs?.length || 0) > 0);

  console.log(
    JSON.stringify(
      {
        outDir: path.relative(projectRoot, outDir),
        mirrorAfter,
        totalShots,
        overflowFailureCount: overflowFailures.length,
        brokenImageRoutes: brokenImages.length,
        consoleErrors,
        failedRequests,
        report,
      },
      null,
      2
    )
  );

  if (overflowFailures.length > 0 || brokenImages.length > 0 || failedRequests.length > 0 || consoleErrors.length > 0) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
