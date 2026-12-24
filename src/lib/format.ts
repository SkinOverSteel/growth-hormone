import type { ProductClass, Topic } from "../types/data";

export function formatClass(value: ProductClass): string {
  return value === "long_acting" ? "Long-acting" : "Somatropin";
}

export function formatTopic(value: Topic): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatAccessed(isoDate: string): string {
  return isoDate;
}
