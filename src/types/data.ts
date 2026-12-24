/**
 * Hand-written interfaces that mirror scripts/validate.mjs.
 * If a type and the validator disagree, the validator wins.
 */

export const TIERS = ["reference", "clinical", "preclinical", "third_party"] as const;
export const TOPICS = ["molecule", "products", "assays", "trials", "regulation"] as const;
export const CLASSES = ["somatropin", "long_acting", "somatrem", "pituitary"] as const;
export const STATUSES = ["listed", "discontinued", "withdrawn"] as const;

export type Tier = (typeof TIERS)[number];
export type Topic = (typeof TOPICS)[number];
export type ProductClass = (typeof CLASSES)[number];
export type ProductStatus = (typeof STATUSES)[number];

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
  status: ProductStatus;
  label_year?: number | null;
  approval_date?: string;
  label_source: string;
}

export interface Claim {
  id: string;
  topic: Topic;
  statement: string;
  tier: Tier;
  sources: string[];
  limits?: string;
}

export const SOURCE_FIELDS = ["id", "title", "publisher", "url", "accessed"] as const;
export const PRODUCT_FIELDS = [
  "id",
  "brand",
  "nonproprietary_name",
  "class",
  "labeler",
  "status",
  "label_source",
] as const;
export const PRODUCT_OPTIONAL_FIELDS = ["label_year", "approval_date"] as const;
export const CLAIM_FIELDS = ["id", "topic", "statement", "tier", "sources"] as const;
export const CLAIM_OPTIONAL_FIELDS = ["limits"] as const;
