// Checks that every record is complete, uniquely identified, and sourced.
import { readFileSync } from "node:fs";

const TIERS = ["reference", "clinical", "preclinical", "third_party"];
const TOPICS = ["molecule", "products", "assays", "trials", "regulation"];
const CLASSES = ["somatropin", "long_acting", "somatrem", "pituitary"];
const STATUSES = ["listed", "discontinued", "withdrawn"];

const errors = [];
const load = (name) =>
  JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"));

const [sources, products, claims] = ["sources", "products", "claims"].map(load);

function check(file, records, fields) {
  const seen = new Set();
  records.forEach((record, i) => {
    const where = `${file}.json: ${record.id ?? `record ${i}`}`;
    const fail = (message) => errors.push(`${where}: ${message}`);
    for (const [key, test] of Object.entries(fields)) {
      if (!(key in record)) fail(`missing "${key}"`);
      else if (!test(record[key])) fail(`invalid "${key}": ${JSON.stringify(record[key])}`);
    }
    for (const key of Object.keys(record)) {
      if (!(key in fields)) fail(`unknown field "${key}"`);
    }
    if (seen.has(record.id)) fail("duplicate id");
    seen.add(record.id);
  });
}

const text = (v) => typeof v === "string" && v.trim() !== "";
const id = (v) => typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v);
const oneOf = (list) => (v) => list.includes(v);
const httpsUrl = (v) => typeof v === "string" && URL.canParse(v) && v.startsWith("https://");
const date = (v) => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) && d <= new Date();
};
const year = (v) =>
  v === null || (Number.isInteger(v) && v >= 1950 && v <= new Date().getFullYear());

const sourceIds = new Set(sources.map((s) => s.id));
const knownSource = (v) => sourceIds.has(v);

check("sources", sources, { id, title: text, publisher: text, url: httpsUrl, accessed: date });
check("products", products, {
  id,
  brand: text,
  nonproprietary_name: text,
  class: oneOf(CLASSES),
  labeler: text,
  status: oneOf(STATUSES),
  label_initial_us_approval: year,
  label_source: knownSource,
});
check("claims", claims, {
  id,
  topic: oneOf(TOPICS),
  statement: text,
  tier: oneOf(TIERS),
  sources: (v) => Array.isArray(v) && v.length > 0 && v.every(knownSource),
});

const used = new Set([...products.map((p) => p.label_source), ...claims.flatMap((c) => c.sources ?? [])]);
for (const s of sources) if (!used.has(s.id)) errors.push(`sources.json: ${s.id}: never cited`);

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(`OK: ${products.length} products, ${claims.length} claims, ${sources.length} sources.`);
