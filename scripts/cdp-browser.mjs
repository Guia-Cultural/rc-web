import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const BROWSER_CANDIDATES = {
  win32: [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    path.join(os.homedir(), "AppData\\Local\\Google\\Chrome\\Application\\chrome.exe"),
  ],
  darwin: [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ],
  linux: [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ],
};

export function findBrowserExecutable() {
  const override = process.env.BROWSER_PATH?.trim();
  if (override) {
    if (fs.existsSync(override)) return override;
    throw new Error(`BROWSER_PATH points to a non-existent binary: ${override}`);
  }

  const list = BROWSER_CANDIDATES[process.platform] || BROWSER_CANDIDATES.linux;
  const found = list.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(
      `No Chromium/Edge/Chrome executable found for platform "${process.platform}". Set BROWSER_PATH to your browser binary.`
    );
  }
  return found;
}

export async function getFreePort() {
  const fixed = Number(process.env.CDP_PORT || 0);
  if (fixed > 0) return fixed;

  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 9222;
      server.close(() => resolve(port));
    });
  });
}

async function waitForCdpTarget(port) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const targets = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json());
      const page =
        targets.find((t) => t.type === "page" && !t.url.startsWith("edge://") && !t.url.startsWith("chrome://")) ||
        targets.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page;
    } catch {
      // Browser still starting CDP endpoint
    }
    await sleep(250);
  }
  throw new Error(`CDP target unavailable on 127.0.0.1:${port}`);
}

export async function launchCdpBrowser({
  onNetworkRequest,
  onNetworkResponse,
  onNetworkFailed,
  onConsoleError,
  onLogEntry,
} = {}) {
  const executablePath = findBrowserExecutable();
  const port = await getFreePort();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "rc-cdp-"));

  const proc = spawn(
    executablePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let socket = null;
  let closed = false;

  const close = async () => {
    if (closed) return;
    closed = true;
    try {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    } catch {
      // ignore socket close error
    }
    try {
      proc.kill();
    } catch {
      // ignore kill error
    }
    await sleep(200);
    try {
      fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
    } catch {
      // ignore transient OS lock on temp profile cleanup
    }
  };

  try {
    const target = await waitForCdpTarget(port);
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });

    let seq = 1;
    const eventHandlers = new Map();

    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = seq++;
        const handler = (event) => {
          const msg = JSON.parse(event.data);
          if (msg.id === id) {
            socket.removeEventListener("message", handler);
            if (msg.error) reject(new Error(msg.error.message));
            else resolve(msg.result);
          }
        };
        socket.addEventListener("message", handler);
        socket.send(JSON.stringify({ id, method, params }));
      });

    const onEvent = (method, handler) => {
      const list = eventHandlers.get(method) || [];
      list.push(handler);
      eventHandlers.set(method, list);
      return () => {
        const next = (eventHandlers.get(method) || []).filter((fn) => fn !== handler);
        eventHandlers.set(method, next);
      };
    };

    socket.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (!msg.method) return;

      const registered = eventHandlers.get(msg.method);
      if (registered?.length) {
        for (const fn of registered) {
          Promise.resolve(fn(msg.params)).catch(() => {});
        }
      }

      if (msg.method === "Network.requestWillBeSent" && onNetworkRequest) {
        onNetworkRequest(msg.params);
      } else if (msg.method === "Network.responseReceived" && onNetworkResponse) {
        onNetworkResponse(msg.params);
      } else if (msg.method === "Network.loadingFailed" && onNetworkFailed) {
        onNetworkFailed(msg.params);
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error" && onConsoleError) {
        const text = msg.params.args?.map((a) => a.value ?? a.description ?? "").join(" ");
        onConsoleError(text);
      } else if (msg.method === "Runtime.exceptionThrown" && onConsoleError) {
        const ex = msg.params?.exceptionDetails;
        onConsoleError(ex?.exception?.description || ex?.text || "Uncaught runtime exception");
      } else if (msg.method === "Log.entryAdded" && msg.params?.entry && onLogEntry) {
        onLogEntry(msg.params.entry);
      }
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("DOM.enable");
    await send("Log.enable");

    const evalExpr = async (expression) => {
      const res = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || "Eval error");
      }
      return res.result?.value;
    };

    const setViewport = async ({ width, height, mobile = false, deviceScaleFactor = 1 }) => {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor,
        mobile,
      });
    };

    const navigate = async (url, waitMs = 1000) => {
      await send("Page.navigate", { url });
      await sleep(waitMs);
    };

    const waitForSelector = async (selector, timeoutMs = 8000) => {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const found = await evalExpr(`Boolean(document.querySelector(${JSON.stringify(selector)}))`);
        if (found) return;
        await sleep(150);
      }
      throw new Error(`Timed out waiting for selector: ${selector}`);
    };

    const waitForText = async (substr, timeoutMs = 8000) => {
      const lower = substr.toLowerCase();
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const bodyText = await evalExpr("document.body?.innerText || ''");
        if (bodyText.toLowerCase().includes(lower)) return bodyText;
        await sleep(200);
      }
      throw new Error(`Timed out waiting for text: ${substr}`);
    };

    const screenshot = async (filePath) => {
      const shot = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(filePath, Buffer.from(shot.data, "base64"));
    };

    const collectOverflowMetrics = async (expectedWidth, mobile = expectedWidth <= 480) =>
      evalExpr(`(() => {
        const expected = ${Number(expectedWidth)};
        const isMobile = ${Boolean(mobile)};
        const clientWidth = document.documentElement.clientWidth;
        const scrollWidth = document.documentElement.scrollWidth;
        const bodyScrollWidth = document.body ? document.body.scrollWidth : 0;
        const innerWidth = window.innerWidth;
        const visualViewportWidth = window.visualViewport ? window.visualViewport.width : innerWidth;
        const visualViewportScale = window.visualViewport ? window.visualViewport.scale : 1;

        const isClippedByScrollableAncestor = (el) => {
          let cur = el.parentElement;
          while (cur && cur !== document.documentElement) {
            const st = getComputedStyle(cur);
            if (["hidden", "clip", "auto", "scroll"].includes(st.overflowX)) {
              const r = cur.getBoundingClientRect();
              if (r.right <= clientWidth + 1 && r.left >= -1) return true;
            }
            cur = cur.parentElement;
          }
          return false;
        };

        const overflowingElements = [];
        for (const el of document.querySelectorAll("*")) {
          if (el === document.documentElement || el === document.body) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          if (rect.right > clientWidth + 1 || rect.left < -1) {
            if (isClippedByScrollableAncestor(el)) continue;
            overflowingElements.push({
              tag: el.tagName.toLowerCase(),
              id: el.id || null,
              className: typeof el.className === "string" ? el.className.slice(0, 80) : "",
              left: Math.round(rect.left * 10) / 10,
              right: Math.round(rect.right * 10) / 10,
              width: Math.round(rect.width * 10) / 10,
              overflowRight: Math.round((rect.right - clientWidth) * 10) / 10,
            });
            if (overflowingElements.length >= 12) break;
          }
        }

        const hasHorizontalOverflow =
          scrollWidth > clientWidth ||
          bodyScrollWidth > clientWidth ||
          Math.round(visualViewportWidth) !== clientWidth ||
          (isMobile && Math.round(innerWidth) !== expected) ||
          overflowingElements.length > 0;

        return {
          expectedWidth: expected,
          innerWidth,
          clientWidth,
          scrollWidth,
          bodyScrollWidth,
          visualViewportWidth,
          visualViewportScale,
          overflowingElements,
          hasHorizontalOverflow,
        };
      })()`);

    const collectA11yMetrics = async () =>
      evalExpr(`(() => {
        const isVisible = (el) => {
          const st = getComputedStyle(el);
          if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0") return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };

        const hasMain = Boolean(document.querySelector("main"));
        const hasHeader = Boolean(document.querySelector("header"));
        const hasNav = Boolean(document.querySelector("nav"));
        const visibleH1s = Array.from(document.querySelectorAll("h1")).filter((h) => isVisible(h) && h.textContent.trim().length > 0);

        const missingImgAlts = [];
        const brokenImages = [];
        for (const img of document.querySelectorAll("img")) {
          if (!isVisible(img)) continue;
          const rawSrc = img.getAttribute("src");
          const alt = img.getAttribute("alt");
          const decorative = img.getAttribute("aria-hidden") === "true" || img.getAttribute("role") === "presentation";
          if (alt === null && !decorative) {
            missingImgAlts.push(rawSrc || "(no src)");
          }
          if (rawSrc && img.complete && img.naturalWidth === 0) {
            brokenImages.push(rawSrc);
          }
        }

        const unlabeledControls = [];
        for (const el of document.querySelectorAll("input, select, textarea")) {
          if (!isVisible(el)) continue;
          if (el.getAttribute("type") === "hidden") continue;
          const id = el.id;
          const hasForLabel = id ? Boolean(document.querySelector('label[for="' + CSS.escape(id) + '"]')) : false;
          const hasWrappingLabel = Boolean(el.closest("label"));
          const hasAria = Boolean(
            el.getAttribute("aria-label")?.trim() ||
            el.getAttribute("aria-labelledby")?.trim() ||
            el.getAttribute("title")?.trim()
          );
          if (!hasForLabel && !hasWrappingLabel && !hasAria) {
            unlabeledControls.push({
              tag: el.tagName.toLowerCase(),
              type: el.getAttribute("type") || "",
              placeholder: el.getAttribute("placeholder") || "",
              className: typeof el.className === "string" ? el.className.slice(0, 60) : "",
            });
          }
        }

        return {
          hasMain,
          hasHeader,
          hasNav,
          h1Count: visibleH1s.length,
          missingImgAlts,
          brokenImages,
          unlabeledControls,
        };
      })()`);

    return {
      send,
      onEvent,
      evalExpr,
      setViewport,
      navigate,
      waitForSelector,
      waitForText,
      screenshot,
      collectOverflowMetrics,
      collectA11yMetrics,
      close,
    };
  } catch (err) {
    await close();
    throw err;
  }
}
