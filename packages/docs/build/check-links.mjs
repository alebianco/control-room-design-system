#!/usr/bin/env node
/**
 * Fail on a dead link inside the built site: a page or file that is not there,
 * or a #anchor that its page does not have. Links to other sites are not read.
 * Run it after `pnpm run build`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "site-dist");
// The same defaults as astro.config.mjs.
const SITE = process.env.SITE_URL || "https://alebianco.github.io";
const BASE = process.env.BASE_PATH || "/control-room-design-system/";

const decode = (s) => s.replaceAll("&amp;", "&").replaceAll("&#38;", "&");
// Scripts and comments can hold markup that is not on the page.
const read = (file) =>
  readFileSync(file, "utf8").replace(/<script\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, "");

/** The file that a path of the site is served from, or undefined. */
function fileFor(pathname) {
  if (!pathname.startsWith(BASE)) return undefined;
  const file = join(DIST, decodeURIComponent(pathname.slice(BASE.length)));
  return [file, join(file, "index.html")].find((f) => existsSync(f) && statSync(f).isFile());
}

const idsOf = new Map();
function hasId(file, id) {
  if (!idsOf.has(file)) {
    const ids = [...read(file).matchAll(/\s(?:id|name)="([^"]*)"/g)].map((m) => decode(m[1]));
    idsOf.set(file, new Set(ids));
  }
  return idsOf.get(file).has(id);
}

const pages = readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith(".html"));
const dead = [];
let checked = 0;
for (const page of pages) {
  const route = page.replaceAll("\\", "/").replace(/(^|\/)index\.html$/, "$1");
  for (const [, href] of read(join(DIST, page)).matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    const url = new URL(decode(href), SITE + BASE + route);
    if (url.origin !== new URL(SITE).origin) continue;
    checked++;
    const file = fileFor(url.pathname);
    const id = decodeURIComponent(url.hash.slice(1));
    if (!file) dead.push(`${page}: ${href} (no such page)`);
    else if (id && id !== "top" && file.endsWith(".html") && !hasId(file, id))
      dead.push(`${page}: ${href} (no such anchor in ${relative(DIST, file)})`);
  }
}

if (!checked) dead.push("no link found at all: is the site built?");
for (const line of dead) console.error(line);
console.log(`${checked} internal links on ${pages.length} pages, ${dead.length} dead`);
process.exit(dead.length ? 1 : 0);
