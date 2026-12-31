const CACHE_VERSION = "sailingtrainer-2026-12-31-pwa222";
const PRECACHE_URLS = [
  "/",
  "/site.css",
  "/site-nav.js",
  "/site.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/og.png",
  "/sail-day",
  "/sail-day-simulator",
  "/today",
  "/start-here",
  "/go-no-go",
  "/personal-minimums",
  "/departure-return",
  "/readiness",
  "/progress",
  "/privacy",
  "/learning-map",
  "/mistake-clinic",
  "/vessel-check",
  "/final-sail",
  "/daily-drill",
  "/skipper-challenge",
  "/standards-audit",
  "/instructor-packet",
  "/weak-areas",
  "/checkride",
  "/practical-skills",
  "/drill-library",
  "/practice-session",
  "/crew-roles",
  "/course-plan",
  "/certification-path",
  "/crew-briefing",
  "/helm-commands",
  "/logbook",
  "/simulator",
  "/practice-tests",
  "/chartwork",
  "/rules-road-game",
  "/flashcards",
  "/gear",
  "/community",
  "/boat-buying",
  "/study-guide",
  "/cockpit-cards",
  "/checklist",
  "/boat-parts",
  "/rigging-sail-handling",
  "/exam-cram",
  "/points-of-sail",
  "/sail-trim",
  "/reefing-heavy-weather",
  "/maneuvers",
  "/docking-anchoring",
  "/auxiliary-power",
  "/boat-systems",
  "/right-of-way",
  "/navigation-aids",
  "/navigation-lights",
  "/sound-signals",
  "/safety",
  "/float-plan",
  "/vhf-radio",
  "/crew-overboard",
  "/knots",
  "/weather",
  "/weather-trainer",
  "/tides-currents",
  "/sailing-terms",
  "/search",
  "/faq",
  "/resources",
  "/llms.txt",
  "/sitemap.xml"
];

// Cache only this explicit public bundle. Bump CACHE_VERSION with each release.
// Never create offline copies of arbitrary navigations or individual searches.
const PUBLIC_PATHS = new Set(PRECACHE_URLS);
const OWN_CACHE = /^sailingtrainer-\d{4}-\d{2}-\d{2}-pwa\d+$/;

function isPage(path) {
  return path === "/" || /^\/[a-z-]+$/.test(path);
}

async function installBundle() {
  const cache = await caches.open(CACHE_VERSION);
  const requests = PRECACHE_URLS.map((path) =>
    new Request(new URL(path, self.location.origin), { cache: "reload", redirect: "error" })
  );
  // addAll rejects incomplete batches. Also reject soft errors and stale pages
  // that still claim commissions, even if the server returned HTTP 200.
  await cache.addAll(requests);
  for (const path of PRECACHE_URLS) {
    const response = await cache.match(path);
    if (!response || response.status !== 200 || response.redirected ||
        /\b(?:no-store|private)\b/i.test(response.headers.get("Cache-Control") || "")) {
      throw new Error("Offline file unavailable: " + path);
    }
    if (path === "/site-nav.js") {
      const nav = await response.text();
      // Reject a stale release with a different action policy. The prior
      // version remains usable until a complete matching bundle is available.
      if (!nav.includes("function initMeasurement()") || !nav.includes("window.sailingAction") ||
          !nav.includes('"__va_attribution" in window.localStorage') ||
          !nav.includes("const MEASURE_LEARNING = true;") ||
          !nav.includes("const MEASURE_CALENDAR = true;") || !nav.includes("calendar_offer_seen")) {
        throw new Error("Offline navigation is outdated");
      }
    }
    if (!isPage(path)) continue;
    const html = await response.text();
    const canonical = '<link rel="canonical" href="https://sailingtrainer.com' + path + '">';
    if ((path === "/practice-tests" && (!html.includes("function practiceCalendarQuestion(") ||
         !html.includes("US$4.99 once") || !html.includes("calendar_no_499"))) ||
        (path === "/privacy" && (!html.includes('id="calendar"') || !html.includes("US$4.99 planner")))) {
      throw new Error("Offline Practice Calendar disclosure is outdated");
    }
    if (path === "/" && !html.includes("function linkedStation(")) {
      throw new Error("Offline station links are outdated");
    }
    if (path === "/progress" && !html.includes("function sameRestorePreview(")) {
      throw new Error("Offline progress page is outdated");
    }
    if (!html.includes(canonical) || !html.includes('<script defer src="/site-nav.js"></script>') ||
        /<script[^>]+src="(?!\/site-nav\.js")|window\.va\b/.test(html) ||
        /Amazon Associate|earns from qualifying purchases|amazon\.com\/s\?[^"'\s<>]*&(?:amp;)?tag=/i.test(html)) {
      throw new Error("Offline page is outdated or unexpected: " + path);
    }
  }
  await self.skipWaiting();
}

self.addEventListener("install", (event) => {
  event.waitUntil(installBundle().catch(async (error) => {
    await caches.delete(CACHE_VERSION);
    throw error;
  }));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => OWN_CACHE.test(key) && key !== CACHE_VERSION)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function cached(path) {
  try {
    const cache = await caches.open(CACHE_VERSION);
    return await cache.match(path);
  } catch {
    return undefined;
  }
}

async function navigate(request, path) {
  // Keep the original URL in the browser so /search?q=... still works offline.
  // Only a clean, versioned route can supply the fallback. Never mask a 4xx.
  const network = fetch(request, { cache: "no-cache" }).catch(() => undefined);
  let timer;
  try {
    const slow = new Promise((resolve) => {
      timer = setTimeout(resolve, 3500);
    });
    const live = await Promise.race([network, slow]);
    if (live && live.status < 500) return live;
    return await cached(path) || live || await network || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("Range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const path = url.pathname.replace(/\/$/, "").replace(/\.html$/, "") || "/";
    const route = path === "/index" ? "/" : path;
    if (isPage(route) && PUBLIC_PATHS.has(route)) event.respondWith(navigate(request, route));
    return;
  }
  if (url.search || !PUBLIC_PATHS.has(url.pathname) || isPage(url.pathname)) return;
  event.respondWith(cached(url.pathname).then((copy) => copy || fetch(request)));
});
