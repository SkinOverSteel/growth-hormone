import type { Claim, Product } from "../types/data";
import { claimsCitingSource, getClaim, products } from "./data";

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

export interface HistoryEntry {
  product: Product;
  sortKey: string;
  dateLabel: string;
  dateKind: string;
  claim?: Claim;
}

function parseRecordedDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const iso = value.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  const named = value.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\b/i,
  );
  if (named) {
    const month = MONTHS[named[1].toLowerCase()];
    return `${named[3]}-${month}-${named[2].padStart(2, "0")}`;
  }
  const year = value.match(/\b((?:19|20)\d{2})\b/);
  return year?.[1];
}

function withdrawalClaim(product: Product): Claim | undefined {
  return claimsCitingSource(product.label_source).find(
    (claim) => claim.id.endsWith("-withdrawn") || /withdrew approval/i.test(claim.statement),
  );
}

export function historyEntryForProduct(product: Product): HistoryEntry {
  if (product.status === "withdrawn") {
    const claim = withdrawalClaim(product);
    const parsed = parseRecordedDate(claim?.limits) ?? parseRecordedDate(claim?.statement);
    if (claim && parsed) {
      return {
        product,
        sortKey: parsed,
        dateLabel: claim.limits ?? parsed,
        dateKind: "Withdrawal date recorded on an existing claim",
        claim,
      };
    }
  }

  if (product.id === "nhpp-pituitary-hgh") {
    const claim = getClaim("nhpp-stopped-1985");
    const parsed = parseRecordedDate(claim?.limits) ?? parseRecordedDate(claim?.statement);
    if (claim && parsed) {
      return {
        product,
        sortKey: parsed,
        dateLabel: "1985",
        dateKind: "Distribution stop recorded on an existing claim",
        claim,
      };
    }
  }

  if (product.approval_date && product.approval_date !== "pre-1982") {
    return {
      product,
      sortKey: product.approval_date,
      dateLabel: product.approval_date,
      dateKind: "Approval date recorded on the product",
    };
  }

  if (product.approval_date === "pre-1982") {
    return {
      product,
      sortKey: "1981",
      dateLabel: "pre-1982",
      dateKind: "Approval date recorded on the product",
    };
  }

  if (product.label_year != null) {
    return {
      product,
      sortKey: String(product.label_year),
      dateLabel: String(product.label_year),
      dateKind: "Label year recorded on the product",
    };
  }

  return {
    product,
    sortKey: "9999",
    dateLabel: "—",
    dateKind: "No date recorded on the product",
  };
}

export function historicalProducts(list: Product[] = products): HistoryEntry[] {
  return list
    .filter((product) => product.status === "withdrawn" || product.status === "discontinued")
    .map(historyEntryForProduct)
    .sort((a, b) => {
      const date = a.sortKey.localeCompare(b.sortKey);
      if (date !== 0) return date;
      return a.product.brand.localeCompare(b.product.brand);
    });
}
