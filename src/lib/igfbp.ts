import { getClaim } from "./data";

function required(id: string) {
  const claim = getClaim(id);
  if (!claim) throw new Error(`Missing IGFBP claim: ${id}`);
  return claim;
}

export const domainClaim = required("igfbp-domains");
const rows = [
  [1, 234, "RGD motif", "Similar", "Liver enriched"],
  [2, 289, "RGD motif", "IGF-2 favored", "Blood vessel enhanced"],
  [3, 264, "N-linked sugars", "Similar", "Placenta enhanced"],
  [4, 237, "Two extra cysteines", "Similar", "Low tissue specificity"],
  [5, 252, "Matrix binding", "IGF-2 favored", "Low tissue specificity"],
  [6, 216, "O-linked sugars", "IGF-2 strongly favored", "Blood vessel enhanced"],
] as const;

export const proteins = rows.map(([number, length, feature, affinity, rna]) => {
  const id = `igfbp${number}`;
  return {
    id, name: `IGFBP-${number}`, length, feature, affinity, rna,
    profile: required(id + "-profile"),
    tissue: required(id + "-rna"),
    role: required(id + "-role"),
  };
});

export const igfbpSources = [...new Set([domainClaim, ...proteins.flatMap(p =>
  [p.profile, p.tissue, p.role]
)].flatMap(c => c.sources))];
