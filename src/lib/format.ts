import type { ProductClass, ProductStatus, Topic } from "../types/data";

export function formatClass(value: ProductClass): string {
  if (value === "long_acting") return "Long-acting";
  if (value === "somatrem") return "Somatrem";
  if (value === "pituitary") return "Pituitary";
  return "Somatropin";
}

export function formatStatus(value: ProductStatus): string {
  if (value === "discontinued") return "Discontinued";
  if (value === "withdrawn") return "Withdrawn";
  return "Listed";
}

export function formatYear(value: number | null | undefined): string {
  return value == null ? "—" : String(value);
}

export function formatApproval(value: string | undefined): string {
  return value ?? "—";
}

export function formatTopic(value: Topic): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatAccessed(isoDate: string): string {
  return isoDate;
}
