// Fail when built HTML points at an internal path that is missing from dist/.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { fileURLToPath } from "node:url";
const dist = fileURLToPath(new URL("../dist", import.meta.url));

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function exists(path) {
  try {
    return statSync(path).isFile() || statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function resolveTarget(fromFile, href) {
  const cleaned = href.split("#")[0].split("?")[0];
  if (!cleaned) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(cleaned)) return null;
  const absolute = cleaned.startsWith("/")
    ? join(dist, cleaned)
    : join(dirname(fromFile), cleaned);
  const candidates = [
    absolute,
    `${absolute}.html`,
    join(absolute, "index.html"),
  ];
  if (cleaned === "/" || cleaned === "") candidates.push(join(dist, "index.html"));
  return candidates.find((candidate) => exists(candidate) && statSync(candidate).isFile()) ?? null;
}

const htmlFiles = walk(dist).filter((path) => path.endsWith(".html"));
const missing = [];

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const hrefs = [...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const href of hrefs) {
    if (href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    if (/^https?:\/\//i.test(href) || href.startsWith("//")) continue;
    if (href.startsWith("data:") || href.startsWith("#")) continue;
    const target = resolveTarget(file, href);
    if (!target) missing.push(`${relative(dist, file)} -> ${href}`);
  }
}

if (missing.length) {
  console.error(missing.join("\n"));
  console.error(`\n${missing.length} internal link(s) missing from dist/.`);
  process.exit(1);
}

console.log(`OK: ${htmlFiles.length} HTML files, internal links resolve.`);
