import type { Claim, Product } from "../types/data";
import { getClaim, getProduct, products } from "./data";

export const eventKinds = {
  approval: "Approval",
  withdrawal: "Approval withdrawn",
  decision: "Agency decision",
  enforcement: "Enforcement and courts",
  warning: "Consumer warning",
} as const;

export type EventKind = keyof typeof eventKinds;

export interface RegulatoryEvent {
  claim: Claim;
  /** As precise as the claim: YYYY-MM-DD, YYYY-MM, YYYY, or pre-1982. */
  date: string;
  kind: EventKind;
  product?: Product;
}

// Each event restates one existing claim. The date must appear in that claim's
// statement or limits, so nothing here is more precise than the record.
const records: [claim: string, date: string, kind: EventKind, product?: string][] = [
  ["asellacrin-pre-1982", "pre-1982", "approval", "asellacrin"],
  ["crescormon-pre-1982", "pre-1982", "approval", "crescormon"],
  ["nhpp-stopped-1985", "1985", "decision", "nhpp-pituitary-hgh"],
  ["protropin-approval-1985", "1985-10-17", "approval", "protropin"],
  ["humatrope-approval-1987", "1987-03-08", "approval", "humatrope"],
  ["protropin-appeal", "1990-06", "enforcement", "protropin"],
  ["nutropin-original-approval", "1993-11-17", "approval", "nutropin"],
  ["norditropin-first-approval", "1995-05-08", "approval", "norditropin"],
  ["zomacton-original-approval", "1995-05-25", "approval", "zomacton"],
  ["genotropin-original-approval", "1995-08-24", "approval", "genotropin"],
  ["nutropin-aq-original-approval", "1995-12-29", "approval", "nutropin-aq"],
  ["serostim-original-approval", "1996-08-23", "approval", "serostim"],
  ["saizen-original-approval", "1996-10-08", "approval", "saizen"],
  ["nutropin-depot-approval-1999", "1999-12-22", "approval", "nutropin-depot"],
  ["norditropin-current-approval", "2000-06-20", "approval", "norditropin"],
  ["asellacrin-withdrawn", "2002-11-12", "withdrawal", "asellacrin"],
  ["iss-approval", "2003-07", "approval", "humatrope"],
  ["crescormon-withdrawn", "2003-09-17", "withdrawal", "crescormon"],
  ["ftc-advertising", "2005", "enforcement"],
  ["omnitrope-original-approval", "2006-05-30", "approval", "omnitrope"],
  ["protropin-withdrawn", "2006-06-16", "withdrawal", "protropin"],
  ["valtropin-approval-2007", "2007-04-19", "approval", "valtropin"],
  ["nutropin-depot-withdrawn", "2007-12-07", "withdrawal", "nutropin-depot"],
  ["accretropin-original-approval", "2008-01-23", "approval", "accretropin"],
  ["blum-plea", "2008-02", "enforcement"],
  ["norditropin-first-application-withdrawn", "2009-06-18", "withdrawal", "norditropin"],
  ["segredo-diversion", "2010", "enforcement"],
  ["dnp-unapproved", "2012", "enforcement"],
  ["geref-withdrawal", "2013", "decision"],
  ["tev-tropin-rename", "2015-06-12", "decision", "zomacton"],
  ["valtropin-withdrawn", "2019-05-01", "withdrawal", "valtropin"],
  ["sogroya-original-approval", "2020-08-28", "approval", "sogroya"],
  ["skytrofa-original-approval", "2021-08-25", "approval", "skytrofa"],
  ["ngenla-original-approval", "2023-06-27", "approval", "ngenla"],
  ["ikids-undisclosed", "2025-09", "warning"],
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
  "September", "October", "November", "December"];

export function formatEventDate(date: string): string {
  if (date === "pre-1982") return "Before 1982";
  const [year, month, day] = date.split("-");
  if (!month) return year;
  const name = MONTHS[Number(month) - 1];
  return day ? `${name} ${Number(day)}, ${year}` : `${name} ${year}`;
}

const sortKey = (date: string) => (date === "pre-1982" ? "1981" : date);

export const regulatoryEvents: RegulatoryEvent[] = records
  .map(([claimId, date, kind, productId]) => {
    const claim = getClaim(claimId);
    if (!claim) throw new Error(`Unknown claim on the regulatory timeline: ${claimId}`);
    const product = productId ? getProduct(productId) : undefined;
    if (productId && !product) throw new Error(`Unknown product on the regulatory timeline: ${productId}`);
    return { claim, date, kind, product };
  })
  .sort((a, b) => sortKey(a.date).localeCompare(sortKey(b.date)));

/** Products for which no dated event is on file. Shown so the gap is visible. */
export const productsWithoutEvents: Product[] = products
  .filter((product) => !regulatoryEvents.some((event) => event.product?.id === product.id))
  .sort((a, b) => a.brand.localeCompare(b.brand));
