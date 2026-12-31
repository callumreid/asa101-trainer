import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const files = fs.readdirSync(root).filter((file) => file.endsWith(".html")).sort();
const failures = [];

for (const file of files) {
  const html = fs.readFileSync(path.join(root, file), "utf8");

  // Include /privacy even though it deliberately stays out of the sitemap.
  if (/Amazon Associate|earns from qualifying purchases|sailingtraine-20|affiliate search link helps support/i.test(html)) {
    failures.push(`${file}: retired Amazon affiliate claim or tag`);
  }

  const scripts = [...html.matchAll(/<script(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1].trim())
    .filter(Boolean);

  scripts.forEach((js, index) => {
    try {
      new Function(js);
    } catch (error) {
      failures.push(`${file}: inline script ${index + 1} syntax: ${error.message}`);
    }
  });

  const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => match[1]);

  jsonLdBlocks.forEach((json) => {
    try {
      JSON.parse(json);
    } catch (error) {
      failures.push(`${file}: invalid JSON-LD: ${error.message}`);
    }
  });

  if (/<script[^>]+src="(?!\/site-nav\.js")|window\.va\b/.test(html)) {
    failures.push(file + ": bypassed shared production measurement policy");
  }

  const requiredMarkers = [
    ["title", /<title>[^<]+<\/title>/],
    ["description", /<meta name="description" content="[^"]+"/],
    ["canonical", /<link rel="canonical" href="[^"]+"/],
    ["og image", /<meta property="og:image" content="https:\/\/sailingtrainer\.com\/og\.png"/],
    ["twitter card", /<meta name="twitter:card" content="summary_large_image"/],
    ["web app manifest", /<link rel="manifest" href="\/site\.webmanifest"/],
    ["quick jump", /<script defer src="\/site-nav\.js"><\/script>/],
    ["service worker", /navigator\.serviceWorker\.register\("\/service-worker\.js"\)/],
  ];

  requiredMarkers.forEach(([label, pattern]) => {
    if (!pattern.test(html)) failures.push(`${file}: missing ${label}`);
  });

  if (file !== "privacy.html" && jsonLdBlocks.length < 1) {
    failures.push(`${file}: missing JSON-LD`);
  }

  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]+)(?:[?#][^"]*)?"/g)) {
    const local = match[1];
    if (local.startsWith("/_vercel/")) continue;

    let target = local === "/" ? "index.html" : local.slice(1);
    if (!path.extname(target)) target += ".html";

    if (!fs.existsSync(path.join(root, target))) {
      failures.push(`${file}: local reference missing ${local} -> ${target}`);
    }
  }
}

const nav = fs.readFileSync(path.join(root, "site-nav.js"), "utf8");
new Function(nav);
if (/adsbygoogle|pagead2\.googlesyndication/.test(nav)) failures.push("Unexpected advertising loader");
for (const marker of ["initMeasurement", "beforeSend", "/_vercel/insights/script.js",
  "/_vercel/speed-insights/script.js", "amazon_link_click"]) {
  if (!nav.includes(marker)) failures.push("site-nav.js: missing guarded loader marker " + marker);
}

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
for (const page of files.filter((file) => file !== "privacy.html")) {
  const route = page === "index.html" ? "/" : `/${page.replace(/\.html$/, "")}`;
  const url = route === "/" ? "https://sailingtrainer.com/" : `https://sailingtrainer.com${route}`;
  if (!sitemap.includes(`<loc>${url}</loc>`)) {
    failures.push(`sitemap missing ${url}`);
  }
}

JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
JSON.parse(fs.readFileSync(path.join(root, "site.webmanifest"), "utf8"));

["service-worker.js", "icon-192.png", "icon-512.png", "llms.txt"].forEach((file) => {
  if (!fs.existsSync(path.join(root, file))) failures.push(`missing ${file}`);
});

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Validated ${files.length} HTML files: scripts, JSON-LD, SEO markers, analytics loaders, local refs, sitemap, vercel.json.`);

// Exercise the actual shared loader using inert fixtures. No network or browser.
import assert from "node:assert/strict";
import vm from "node:vm";
function fixture(host, query = "", device = {}, enabled = false) {
  const sources = [], calls = [];
  const location = new URL(host + "/practice-tests" + query);
  const window = { location, localStorage: {}, va: (...args) => calls.push(args) };
  window.top = window;
  window.sessionStorage = {
    getItem(key) { return this[key]; },
    setItem(key, value) { this[key] = value; }
  };
  const document = {
    readyState: "loading", addEventListener() {}, createElement: () => ({}),
    head: { appendChild: node => sources.push(node.src) },
    querySelector: () => ({ href: "https://sailingtrainer.com/practice-tests" })
  };
  const code = nav.replace(/const MEASURE_LEARNING = (true|false);/, "const MEASURE_LEARNING = " + enabled + ";");
  vm.runInNewContext(code, { window, document, navigator: device, URL });
  for (const name of ["practice_test_started", "standards_audit_rated", "simulator_mission_started"]) {
    window.sailingAction?.(name);
  }
  return { sources, calls };
}
// Verify the shipped configuration as well as both simulated states.
assert.ok(nav.includes("const MEASURE_LEARNING = true;"));
const worker = fs.readFileSync(path.join(root, "service-worker.js"), "utf8");
assert.ok(worker.includes("pwa222") && worker.includes('nav.includes("const MEASURE_LEARNING = true;")'));
assert.ok(worker.includes("function linkedStation("));
assert.ok(fs.readFileSync(path.join(root, "index.html"), "utf8").includes("function linkedStation("));
assert.ok(worker.includes("function sameRestorePreview("));
assert.ok(fs.readFileSync(path.join(root, "progress.html"), "utf8").includes("function sameRestorePreview("));
assert.ok(nav.includes("const MEASURE_CALENDAR = true;"));
assert.ok(nav.includes('"__va_attribution" in window.localStorage'));
assert.ok(worker.includes("function practiceCalendarQuestion("));
assert.ok(fs.readFileSync(path.join(root, "practice-tests.html"), "utf8").includes("US$4.99 once"));
assert.ok(fs.readFileSync(path.join(root, "privacy.html"), "utf8").includes('id="calendar"'));
const site = "https://sailingtrainer.com";
for (const args of [["https://preview.invalid"], [site, "?qa=1"], [site, "?demo"], [site, "?q=example"],
  [site, "", { webdriver: true }], [site, "", { globalPrivacyControl: true }], [site, "", { onLine: false }]]) {
  assert.deepEqual(fixture(...args), { sources: [], calls: [] });
}
for (const enabled of [true, false]) {
  const { calls, sources } = fixture(site, "", {}, enabled);
  assert.deepEqual(sources, ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]);
  assert.equal(calls[0][0], "beforeSend");
  assert.equal(calls[0][1]({ type: "event", url: site + "/practice-tests#example" }).url, site + "/practice-tests");
  assert.deepEqual(JSON.parse(JSON.stringify(calls.slice(1))), enabled ? [["event", { name: "practice_test_started" }]] : []);
}
console.log("Shared script and event controls passed offline.");
