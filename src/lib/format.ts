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

export function formatTrialStatus(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatTrialPhase(value: string): string {
  if (value === "phase2_phase3") return "Phase 2/3";
  if (value === "early_phase1") return "Early phase 1";
  if (value === "na") return "Not applicable";
  if (value.startsWith("phase")) return `Phase ${value.slice(5)}`;
  return value;
}

export function formatYear(value: number | null | undefined): string {
  return value == null ? "—" : String(value);
}

export function formatApproval(value: string | undefined): string {
  return value ?? "—";
}

export function formatTopic(value: Topic): string {
  const words = value.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function formatAccessed(isoDate: string): string {
  return isoDate;
}

export function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}…`;
}
