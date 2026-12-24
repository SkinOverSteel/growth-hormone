import type { APIRoute } from "astro";
import { claims, products, sources } from "../lib/data";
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
];

export const prerender = true;

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE}${path === "/" ? "/" : path}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
