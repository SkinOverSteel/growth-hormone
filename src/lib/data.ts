import claimsJson from "../../data/claims.json";
import productsJson from "../../data/products.json";
import sourcesJson from "../../data/sources.json";
import type { Claim, Product, Source, Tier, Topic } from "../types/data";

export const sources = sourcesJson as Source[];
export const products = productsJson as Product[];
export const claims = claimsJson as Claim[];

const sourceById = new Map(sources.map((source) => [source.id, source]));
const productById = new Map(products.map((product) => [product.id, product]));
const claimById = new Map(claims.map((claim) => [claim.id, claim]));

export function getSource(id: string): Source {
  const source = sourceById.get(id);
  if (!source) throw new Error(`Unknown source: ${id}`);
  return source;
}

export function getProduct(id: string): Product | undefined {
  return productById.get(id);
}

export function getClaim(id: string): Claim | undefined {
  return claimById.get(id);
}

export function sourcesForIds(ids: string[]): Source[] {
  return ids.map(getSource);
}

export function claimsCitingSource(sourceId: string): Claim[] {
  return claims.filter((claim) => claim.sources.includes(sourceId));
}

export function productsCitingSource(sourceId: string): Product[] {
  return products.filter((product) => product.label_source === sourceId);
}

/** Claims that cite this product's label source. The data has no other product–claim join. */
export function claimsForProduct(product: Product): Claim[] {
  return claimsCitingSource(product.label_source);
}

export function moleculeClaims(): Claim[] {
  return claims.filter((claim) => claim.topic === "molecule");
}

export interface ClaimFilter {
  topic?: Topic | "";
  tier?: Tier | "";
}

export function filterClaims(list: Claim[], filter: ClaimFilter): Claim[] {
  return list.filter((claim) => {
    if (filter.topic && claim.topic !== filter.topic) return false;
    if (filter.tier && claim.tier !== filter.tier) return false;
    return true;
  });
}

export function parseTopicParam(value: string | null): Topic | "" {
  if (!value) return "";
  return (["molecule", "products", "assays", "trials", "regulation"] as const).includes(
    value as Topic,
  )
    ? (value as Topic)
    : "";
}

export function parseTierParam(value: string | null): Tier | "" {
  if (!value) return "";
  return (["reference", "clinical", "preclinical", "third_party"] as const).includes(value as Tier)
    ? (value as Tier)
    : "";
}

export function claimsFilterPath(topic: Topic | "", tier: Tier | ""): string {
  if (topic && tier) return `/claims/topic/${topic}/tier/${tier}`;
  if (topic) return `/claims/topic/${topic}`;
  if (tier) return `/claims/tier/${tier}`;
  return "/claims";
}

export function uniqueSources(ids: string[]): Source[] {
  const seen = new Set<string>();
  const result: Source[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(getSource(id));
  }
  return result;
}
