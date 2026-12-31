import claimsJson from "../../data/claims.json";
import productsJson from "../../data/products.json";
import sourcesJson from "../../data/sources.json";
import trialsJson from "../../data/trials.json";
import type { Claim, Product, ProductStatus, Source, Tier, Topic, Trial } from "../types/data";

export const sources = sourcesJson as Source[];
export const products = productsJson as Product[];
export const claims = claimsJson as Claim[];
export const trials = trialsJson as Trial[];

const STATUS_ORDER: Record<ProductStatus, number> = {
  listed: 0,
  discontinued: 1,
  withdrawn: 2,
};

export function productsByStatus(list: Product[] = products): Product[] {
  return [...list].sort((a, b) => {
    const status = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (status !== 0) return status;
    return a.brand.localeCompare(b.brand);
  });
}

const sourceById = new Map(sources.map((source) => [source.id, source]));
const productById = new Map(products.map((product) => [product.id, product]));
const claimById = new Map(claims.map((claim) => [claim.id, claim]));
const trialById = new Map(trials.map((trial) => [trial.id, trial]));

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

export function getTrial(id: string): Trial | undefined {
  return trialById.get(id);
}

export function claimsForTrial(trialId: string): Claim[] {
  return claims.filter((claim) => claim.trial_id === trialId);
}

export function trialsCitingSource(sourceId: string): Trial[] {
  return trials.filter((trial) => trial.source === sourceId);
}

export function newestAccessed(sourceIds: string[]): string | undefined {
  const dates = sourceIds.map((id) => getSource(id).accessed).sort();
  return dates.at(-1);
}

export function newestSourceAccessed(): string {
  return [...sources.map((source) => source.accessed)].sort().at(-1) ?? "";
}

export function buildDate(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function lastmodForSources(sourceIds: string[], fallback = buildDate()): string {
  return newestAccessed(sourceIds) ?? fallback;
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
  topic?: Topic | Topic[] | "";
  tier?: Tier | Tier[] | "";
}

function asFilterList<T extends string>(value: T | T[] | "" | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function filterClaims(list: Claim[], filter: ClaimFilter): Claim[] {
  const topics = asFilterList(filter.topic);
  const tiers = asFilterList(filter.tier);
  return list.filter((claim) => {
    if (topics.length > 0 && !topics.includes(claim.topic)) return false;
    if (tiers.length > 0 && !tiers.includes(claim.tier)) return false;
    return true;
  });
}

const TOPIC_VALUES = ["molecule", "products", "assays", "trials", "regulation", "sexual_health"] as const;
const TIER_VALUES = ["reference", "clinical", "preclinical", "third_party"] as const;

export function parseTopicParam(value: string | null): Topic | "" {
  if (!value) return "";
  return (TOPIC_VALUES as readonly string[]).includes(value) ? (value as Topic) : "";
}

export function parseTierParam(value: string | null): Tier | "" {
  if (!value) return "";
  return (TIER_VALUES as readonly string[]).includes(value) ? (value as Tier) : "";
}

function parseFilterList<T extends string>(values: string[], allowed: readonly T[]): T[] {
  const seen = new Set<T>();
  const result: T[] = [];
  for (const raw of values) {
    for (const part of raw.split(",")) {
      const value = part.trim();
      if ((allowed as readonly string[]).includes(value) && !seen.has(value as T)) {
        seen.add(value as T);
        result.push(value as T);
      }
    }
  }
  return result;
}

export function parseTopicList(values: string[]): Topic[] {
  return parseFilterList(values, TOPIC_VALUES);
}

export function parseTierList(values: string[]): Tier[] {
  return parseFilterList(values, TIER_VALUES);
}

export function claimsFilterSearch(topics: Topic[], tiers: Tier[]): string {
  const params = new URLSearchParams();
  for (const topic of topics) params.append("topic", topic);
  for (const tier of tiers) params.append("tier", tier);
  const query = params.toString();
  return query ? `?${query}` : "";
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
