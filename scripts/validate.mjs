// Checks that every record is complete, uniquely identified, and sourced.
import { readFileSync } from "node:fs";

const TIERS = ["reference", "clinical", "preclinical", "third_party"];
const TOPICS = ["molecule", "products", "assays", "trials", "regulation", "sexual_health"];
const CLASSES = ["somatropin", "long_acting", "somatrem", "pituitary"];
const STATUSES = ["listed", "discontinued", "withdrawn"];
const TRIAL_STATUSES = [
  "completed",
  "terminated",
  "withdrawn",
  "recruiting",
  "active_not_recruiting",
  "not_yet_recruiting",
  "suspended",
  "unknown",
];
const TRIAL_PHASES = [
  "early_phase1",
  "phase1",
  "phase2",
  "phase3",
  "phase4",
  "phase2_phase3",
  "na",
];

const errors = [];
const warnings = [];
const load = (name) =>
  JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"));

const [sources, products, claims, trials] = ["sources", "products", "claims", "trials"].map(load);

function check(file, records, fields, optional = {}) {
  const seen = new Set();
  records.forEach((record, i) => {
    const where = `${file}.json: ${record.id ?? `record ${i}`}`;
    const fail = (message) => errors.push(`${where}: ${message}`);
    for (const [key, test] of Object.entries(fields)) {
      if (!(key in record)) fail(`missing "${key}"`);
      else if (!test(record[key])) fail(`invalid "${key}": ${JSON.stringify(record[key])}`);
    }
    for (const [key, test] of Object.entries(optional)) {
      if (key in record && !test(record[key])) fail(`invalid "${key}": ${JSON.stringify(record[key])}`);
    }
    for (const key of Object.keys(record)) {
      if (!(key in fields) && !(key in optional)) fail(`unknown field "${key}"`);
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
const approvalDate = (v) => v === "pre-1982" || date(v);
const registryDate = (v) => {
  if (typeof v !== "string") return false;
  if (/^\d{4}-\d{2}$/.test(v)) {
    const [year, month] = v.split("-").map(Number);
    return month >= 1 && month <= 12 && year >= 1950 && year <= new Date().getFullYear();
  }
  return date(v);
};
const nctId = (v) => typeof v === "string" && /^nct-\d{8}$/.test(v);
const wholeNumber = (v) => Number.isInteger(v) && v >= 0;
const bool = (v) => typeof v === "boolean";

const sourceIds = new Set(sources.map((s) => s.id));
const knownSource = (v) => sourceIds.has(v);

check("sources", sources, { id, title: text, publisher: text, url: httpsUrl, accessed: date });
check(
  "products",
  products,
  {
    id,
    brand: text,
    nonproprietary_name: text,
    class: oneOf(CLASSES),
    labeler: text,
    status: oneOf(STATUSES),
    label_source: knownSource,
  },
  {
    label_year: year,
    approval_date: approvalDate,
  },
);
check(
  "claims",
  claims,
  {
    id,
    topic: oneOf(TOPICS),
    statement: text,
    tier: oneOf(TIERS),
    sources: (v) => Array.isArray(v) && v.length > 0 && v.every(knownSource),
  },
  {
    limits: text,
    trial_id: nctId,
  },
);
check(
  "trials",
  trials,
  {
    id: nctId,
    title: text,
    condition: text,
    phase: oneOf(TRIAL_PHASES),
    sponsor: text,
    intervention: text,
    status: oneOf(TRIAL_STATUSES),
    enrollment: wholeNumber,
    start_date: registryDate,
    results_posted: bool,
    source: knownSource,
  },
  {
    completion_date: registryDate,
    stop_reason: text,
  },
);

const seenIds = new Map();
for (const [file, records] of [
  ["sources", sources],
  ["products", products],
  ["claims", claims],
  ["trials", trials],
]) {
  for (const record of records) {
    const previous = seenIds.get(record.id);
    if (previous) {
      errors.push(`${file}.json: ${record.id}: duplicate id also used in ${previous}.json`);
    } else {
      seenIds.set(record.id, file);
    }
  }
}

for (const claim of claims) {
  if (!Array.isArray(claim.sources)) continue;
  const seen = new Set();
  for (const sourceId of claim.sources) {
    if (seen.has(sourceId)) {
      errors.push(`claims.json: ${claim.id}: duplicate source "${sourceId}"`);
    }
    seen.add(sourceId);
  }
  if (typeof claim.statement === "string" && claim.statement.includes(" and ") && !claim.limits) {
    warnings.push(
      `claims.json: ${claim.id}: statement contains " and " and has no limits field`,
    );
  }
}

const cutoff = new Date();
cutoff.setUTCDate(cutoff.getUTCDate() - 365);
const buildDay = new Date().toISOString().slice(0, 10);
for (const source of sources) {
  if (typeof source.accessed === "string" && new Date(source.accessed) < cutoff) {
    warnings.push(`sources.json: ${source.id}: accessed ${source.accessed} is older than 365 days`);
  }
  if (typeof source.accessed === "string" && source.accessed > buildDay) {
    warnings.push(
      `sources.json: ${source.id}: accessed ${source.accessed} postdates the build (${buildDay})`,
    );
  }
}

const trialIds = new Set(trials.map((trial) => trial.id));
for (const claim of claims) {
  if (claim.trial_id && !trialIds.has(claim.trial_id)) {
    errors.push(`claims.json: ${claim.id}: unknown trial_id "${claim.trial_id}"`);
  }
}

const used = new Set([
  ...products.map((p) => p.label_source),
  ...claims.flatMap((c) => c.sources ?? []),
  ...trials.map((trial) => trial.source),
]);
for (const s of sources) if (!used.has(s.id)) errors.push(`sources.json: ${s.id}: never cited`);

if (warnings.length) {
  console.warn(warnings.join("\n"));
  console.warn(`\n${warnings.length} warning(s).`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(
  `OK: ${products.length} products, ${claims.length} claims, ${sources.length} sources, ${trials.length} trials.`,
);
