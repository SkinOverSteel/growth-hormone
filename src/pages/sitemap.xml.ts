import type { APIRoute } from "astro";
import {
  claims,
  filterClaims,
  newestAccessed,
  newestSourceAccessed,
  products,
  sources,
  trials,
} from "../lib/data";
import { TIERS, TOPICS } from "../types/data";
import { SITE } from "../lib/seo";

const paths = [
  "/",
  "/products",
  "/claims",
  "/sources",
  "/molecule",
  "/assays",
  "/trials",
  "/calculators",
  "/calculators/reconstitution",
  "/calculators/igf-1-sds",
  "/privacy",
  ...products.map((product) => `/products/${product.id}`),
  ...claims.map((claim) => `/claims/${claim.id}`),
  ...sources.map((source) => `/sources/${source.id}`),
  ...TOPICS.map((topic) => `/claims/topic/${topic}`),
  ...TIERS.map((tier) => `/claims/tier/${tier}`),
  ...TOPICS.flatMap((topic) => TIERS.map((tier) => `/claims/topic/${topic}/tier/${tier}`)),
interface SitemapEntry {
  path: string;
  lastmod: string;
}

const fallback = newestSourceAccessed();

function entry(path: string, sourceIds: string[]): SitemapEntry {
  return { path, lastmod: newestAccessed(sourceIds) ?? fallback };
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
  entry("/", sources.map((source) => source.id)),
  entry("/products", products.map((product) => product.label_source)),
  entry("/claims", claims.flatMap((claim) => claim.sources)),
  entry("/sources", sources.map((source) => source.id)),
  entry("/molecule", claims.filter((claim) => claim.topic === "molecule").flatMap((claim) => claim.sources)),
  entry("/assays", claims.filter((claim) => claim.topic === "assays").flatMap((claim) => claim.sources)),
  entry("/trials", trials.map((trial) => trial.source)),
  entry("/trials/results/posted", trials.filter((trial) => trial.results_posted).map((trial) => trial.source)),
  entry("/trials/results/none", trials.filter((trial) => !trial.results_posted).map((trial) => trial.source)),
  { path: "/calculators", lastmod: fallback },
  { path: "/calculators/reconstitution", lastmod: fallback },
  { path: "/calculators/igf-1-sds", lastmod: fallback },
  { path: "/privacy", lastmod: fallback },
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
