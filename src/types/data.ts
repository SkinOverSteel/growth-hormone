/**
 * Hand-written interfaces that mirror scripts/validate.mjs.
 * If a type and the validator disagree, the validator wins.
 */

export const TIERS = ["reference", "clinical", "preclinical", "third_party"] as const;
export const TOPICS = ["molecule", "products", "assays", "trials", "regulation"] as const;
export const CLASSES = ["somatropin", "long_acting"] as const;

export type Tier = (typeof TIERS)[number];
export type Topic = (typeof TOPICS)[number];
export type ProductClass = (typeof CLASSES)[number];

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  accessed: string;
}

export interface Product {
  id: string;
  brand: string;
  nonproprietary_name: string;
  class: ProductClass;
  labeler: string;
  label_initial_us_approval: number;
  label_source: string;
}

export interface Claim {
  id: string;
  topic: Topic;
  statement: string;
  tier: Tier;
  sources: string[];
}

export const SOURCE_FIELDS = ["id", "title", "publisher", "url", "accessed"] as const;
export const PRODUCT_FIELDS = [
  "id",
  "brand",
  "nonproprietary_name",
  "class",
  "labeler",
  "label_initial_us_approval",
  "label_source",
] as const;
export const CLAIM_FIELDS = ["id", "topic", "statement", "tier", "sources"] as const;
