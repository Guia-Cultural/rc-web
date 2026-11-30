import { launchCdpBrowser, sleep } from "./cdp-browser.mjs";

const previewUrl = (process.argv[2] || process.env.PREVIEW_URL || "").replace(/\/+$/, "");
const oidcToken = process.env.VERCEL_OIDC_TOKEN || "";

if (!previewUrl) {
  console.error(
    "Missing PREVIEW_URL. Pass it as an argument or env var:\n  PREVIEW_URL=https://your-preview.vercel.app npm run verify:preview"
  );
  process.exit(1);
}

const previewOrigin = new URL(previewUrl).origin;
const routes = ["/", "/explorar", "/local/1", "/roteiros", "/admin", "/comunidade"];
const viewports = [
  { label: "desktop", width: 1440, height: 900, mobile: false },
  { label: "mobile", width: 390, height: 844, mobile: true },
];

const requests = new Map();
const pageEvents = [];

const browser = await launchCdpBrowser({
  onNetworkRequest: ({ requestId, request }) => {
    requests.set(requestId, { url: request.url, method: request.method });
    if (!request.url.startsWith(previewOrigin) && !request.url.startsWith("data:")) {
      pageEvents.push({
        kind: "request",
        method: request.method,
        url: request.url,
      });
    }
  },
  onNetworkResponse: ({ requestId, response }) => {
    const req = requests.get(requestId);
    if (!req) return;
    pageEvents.push({
      kind: "response",
      method: req.method,
      url: req.url,
      status: response.status,
      mimeType: response.mimeType,
    });
  },
  onNetworkFailed: ({ requestId, errorText, blockedReason }) => {
    const req = requests.get(requestId);
    if (!req) return;
    pageEvents.push({
      kind: "failed",
      method: req.method,
      url: req.url,
      errorText: errorText || "Network error",
      blockedReason: blockedReason || null,
    });
  },
  onConsoleError: (text) => {
    pageEvents.push({ kind: "consoleError", text });
  },
  onLogEntry: (entry) => {
    if (entry.level === "error") {
      pageEvents.push({
        kind: "browserLogError",
        source: entry.source || "unknown",
        text: entry.text || "",
      });
    }
  },
});

try {
  // Attach Vercel OIDC bypass header strictly to the Preview origin (never forwarded to third-party APIs).
  if (oidcToken) {
    await browser.send("Fetch.enable", {
      patterns: [{ urlPattern: `${previewOrigin}/*`, requestStage: "Request" }],
    });
    browser.onEvent("Fetch.requestPaused", async (params) => {
      const headers = Object.entries(params.request.headers || {}).map(([name, value]) => ({ name, value }));
      headers.push({ name: "x-vercel-trusted-oidc-idp-token", value: oidcToken });
      await browser.send("Fetch.continueRequest", {
        requestId: params.requestId,
        headers,
      });
    });
  }

  const routeResults = [];

  for (const vp of viewports) {
    await browser.setViewport(vp);
    for (const route of routes) {
      pageEvents.length = 0;
      await browser.navigate(`${previewUrl}${route}`, 4500);

      const snapshot = await browser.evalExpr(`(() => {
        const imgs = Array.from(document.querySelectorAll("img"))
          .filter((img) => Boolean(img.currentSrc || img.getAttribute("src")))
          .map((img) => ({
            src: img.currentSrc || img.getAttribute("src") || "",
            complete: img.complete,
            naturalWidth: img.naturalWidth,
          }));
        const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0);
        const bodyText = (document.body?.innerText || "").trim();
        return {
          title: document.title,
          textLen: bodyText.length,
          bodySnippet: bodyText.replace(/\\s+/g, " ").slice(0, 260),
          totalImgs: imgs.length,
          loadedImgs: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
          brokenImgs: broken,
          hasErrorBanner: /erro|cors|falha|indispon|não foi possível/i.test(bodyText),
        };
      })()`);

      const overflow = await browser.collectOverflowMetrics(vp.width, vp.mobile);
      const apiEvents = pageEvents.filter(
        (ev) =>
          (ev.kind === "request" || ev.kind === "response" || ev.kind === "failed") &&
          !ev.url.startsWith(previewOrigin) &&
          !ev.url.startsWith("data:")
      );
      const docStatus =
        pageEvents.find((ev) => ev.kind === "response" && ev.url.startsWith(`${previewOrigin}${route}`))?.status || null;
      const consoleErrors = pageEvents
        .filter((ev) => ev.kind === "consoleError" || ev.kind === "browserLogError")
        .map((ev) => (ev.source ? `[${ev.source}] ${ev.text}` : ev.text));

      routeResults.push({
        route,
        viewport: vp.label,
        docStatus,
        ...snapshot,
        overflow: {
          clientWidth: overflow.clientWidth,
          scrollWidth: overflow.scrollWidth,
          visualViewportWidth: overflow.visualViewportWidth,
          hasHorizontalOverflow: overflow.hasHorizontalOverflow,
        },
        apiEvents,
        consoleErrors,
      });

      await sleep(150);
    }
  }

  console.log(JSON.stringify({ previewOrigin, authenticatedWithOidc: Boolean(oidcToken), routeResults }, null, 2));
} finally {
  await browser.close();
}
