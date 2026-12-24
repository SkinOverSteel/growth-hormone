import type { Tier } from "../types/data";

export const TIER_DEFINITIONS: Record<Tier, string> = {
  reference: "Laws, regulator documents, approved labeling, curated scientific databases.",
  clinical: "Studies in humans.",
  preclinical: "Animal, cell, or biochemical studies.",
  third_party: "Independent laboratory or analytical results.",
};

export const TIER_LABELS: Record<Tier, string> = {
  reference: "Reference",
  clinical: "Clinical",
  preclinical: "Preclinical",
  third_party: "Third party",
};

export function isTier(value: string): value is Tier {
  return value in TIER_DEFINITIONS;
}
