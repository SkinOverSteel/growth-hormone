import { hub, resources } from "../lib/discovery";
import { structureSources } from "../lib/structureRecords";
import { igfPath, igfSources } from "../lib/igfComparison";
import { igfbpSources } from "../lib/igfbp";
import { axisSources } from "../lib/axis";
import { signalingPath, signalingSources } from "../lib/signaling";
import { architecturePath, architectureSources } from "../lib/architectures";
import type { APIRoute } from "astro";
import {
  buildDate,
  claims,
  filterClaims,
  lastmodForSources,
  products,
  sources,
  trials,
} from "../lib/data";
import { TIERS, TOPICS } from "../types/data";
import { SITE } from "../lib/seo";

interface SitemapEntry {
  path: string;
  lastmod: string;
}

const built = buildDate();

function entry(path: string, sourceIds: string[]): SitemapEntry {
  return { path, lastmod: lastmodForSources(sourceIds, built) };
}

function staticEntry(path: string): SitemapEntry {
  return { path, lastmod: built };
}

const topicTierPaths = TOPICS.flatMap((topic) =>
  TIERS.flatMap((tier) => {
    const matched = filterClaims(claims, { topic, tier });
    if (matched.length === 0) return [];
    return [entry(`/claims/topic/${topic}/tier/${tier}`, matched.flatMap((claim) => claim.sources))];
  }),
);

const tierPaths = TIERS.flatMap((tier) => {
  const matched = filterClaims(claims, { tier });
  if (matched.length === 0) return [];
  return [entry(`/claims/tier/${tier}`, matched.flatMap((claim) => claim.sources))];
});

const entries: SitemapEntry[] = [
  staticEntry("/archive"),
  staticEntry("/archive/hgh-doping-files"),
  staticEntry("/archive/secretagogue-boom"),
  staticEntry("/archive/billion-dollar-height-industry"),
  staticEntry("/archive/hgh-black-market"),
  staticEntry("/archive/recombinant-revolution"),
  staticEntry("/archive/gh-graveyard"),
  staticEntry("/archive/unpublished-files"),
  staticEntry("/archive/1985"),
  staticEntry("/archive/hgh-anti-aging"),
  staticEntry("/archive/withdrawn-or-discontinued"),
  entry("/axis", axisSources),
  entry(igfPath, igfSources),
  entry("/molecule/igfbp", igfbpSources),
  staticEntry("/updates"),
  entry("/", sources.map((source) => source.id)),
  entry("/products", products.map((product) => product.label_source)),
  entry(
    "/products/history",
    products
      .filter((product) => product.status === "withdrawn" || product.status === "discontinued")
      .map((product) => product.label_source),
  ),
  entry("/claims", claims.flatMap((claim) => claim.sources)),
  entry("/sources", sources.map((source) => source.id)),
  entry(signalingPath, signalingSources),
  entry(architecturePath, architectureSources),
  entry("/molecule/structures", structureSources),
  entry("/molecule/compare", structureSources),
  entry("/molecule/provenance", structureSources),
  staticEntry("/molecule/plate"),
  staticEntry("/molecule/191-vs-192"),
  entry("/molecule/variants", ["uniprot-p01241"]),
  entry("/molecule", claims.filter((claim) => claim.topic === "molecule").flatMap((claim) => claim.sources)),
  entry("/assays", claims.filter((claim) => claim.topic === "assays").flatMap((claim) => claim.sources)),
  entry("/trials", trials.map((trial) => trial.source)),
  entry("/trials/results/posted", trials.filter((trial) => trial.results_posted).map((trial) => trial.source)),
  entry("/trials/results/none", trials.filter((trial) => !trial.results_posted).map((trial) => trial.source)),
  staticEntry("/calculators"),
  staticEntry("/calculators/reconstitution"),
  staticEntry("/calculators/igf-1-sds"),
  staticEntry("/privacy"),
  staticEntry("/methodology"),
  ...products.map((product) => entry(`/products/${product.id}`, [product.label_source])),
  ...claims.map((claim) => entry(`/claims/${claim.id}`, claim.sources)),
  ...sources.map((source) => entry(`/sources/${source.id}`, [source.id])),
  ...trials.map((trial) => entry(`/trials/${trial.id}`, [trial.source])),
  ...TOPICS.map((topic) =>
    entry(
      `/claims/topic/${topic}`,
      filterClaims(claims, { topic }).flatMap((claim) => claim.sources),
    ),
  ),
  ...tierPaths,
  ...topicTierPaths,
];

// Preserve source-based dates for known entries and include every discovery destination.
const listed = new Set(entries.map(item => item.path));
for (const { url } of [hub, ...resources]) {
  if (!listed.has(url)) entries.push(staticEntry(url));
  listed.add(url);
}

export const prerender = true;

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (item) =>
      `  <url><loc>${SITE}${item.path === "/" ? "/" : item.path}</loc><lastmod>${item.lastmod}</lastmod></url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
