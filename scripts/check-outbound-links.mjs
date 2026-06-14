import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const maxArg = process.argv.find((arg) => arg.startsWith("--max="));
const max = maxArg ? Number(maxArg.split("=")[1]) : Infinity;
const files = fs.readdirSync(root)
  .filter((file) => file.endsWith(".html") || file === "README.md" || file === "llms.txt")
  .sort();

const ignoredHosts = new Set([
  "sailingtrainer.com",
  "www.sailingtrainer.com",
  "localhost",
  "127.0.0.1",
]);

const links = new Map();
for (const file of files) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  const matches = text.matchAll(/https?:\/\/[^\s"'<>),]+/g);
  for (const match of matches) {
    const url = match[0].replace(/[.;]+$/, "");
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      continue;
    }
    if (ignoredHosts.has(parsed.hostname)) continue;
    if (!links.has(url)) links.set(url, new Set());
    links.get(url).add(file);
  }
}

const selected = [...links.entries()].slice(0, Number.isFinite(max) ? max : links.size);
const failures = [];
const warnings = [];
let ok = 0;

async function fetchWithTimeout(url, init = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    return await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": "sailingtrainer-link-audit/1.0 (+https://sailingtrainer.com/resources)",
        "accept": "text/html,application/xhtml+xml,application/pdf,*/*;q=0.8",
      },
      ...init,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function check(url, sources) {
  try {
    let response = await fetchWithTimeout(url, { method: "HEAD" });
    if (response.status === 405 || response.status === 403 || response.status === 429) {
      response = await fetchWithTimeout(url, { method: "GET" });
    }
    const status = response.status;
    if ((status >= 200 && status < 400) || [401, 403, 405, 429].includes(status)) {
      if ([401, 403, 405, 429].includes(status)) {
        warnings.push(`${status} ${url} (${[...sources].join(", ")})`);
      } else {
        ok++;
      }
      return;
    }
    failures.push(`${status} ${url} (${[...sources].join(", ")})`);
  } catch (error) {
    warnings.push(`${error.name || "Error"} ${url} (${[...sources].join(", ")})`);
  }
}

async function runPool(items, workerCount = 8) {
  let index = 0;
  const workers = Array.from({ length: workerCount }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await check(current[0], current[1]);
    }
  });
  await Promise.all(workers);
}

await runPool(selected);

if (warnings.length && !args.has("--quiet")) {
  console.warn("Warnings:");
  console.warn(warnings.join("\n"));
}

if (failures.length) {
  console.error("Broken outbound links:");
  console.error(failures.join("\n"));
  process.exit(1);
}

const capped = selected.length < links.size ? `; checked first ${selected.length} of ${links.size}` : "";
console.log(`Outbound link audit passed: ${ok} OK, ${warnings.length} warnings${capped}.`);
process.exit(0);
