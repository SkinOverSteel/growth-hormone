import { igfBonds } from "./structureRecords";
import { getClaim } from "./data";
import { proteins } from "./igfbp";

export const igfPath = "/molecule/igf-1-vs-igf-2";

function requireClaim(id: string) {
  const claim = getClaim(id);
  if (!claim) throw new Error(`Missing growth factor claim: ${id}`);
  return claim;
}

export const factors = [
  { name: "IGF-1", length: 70, bonds: igfBonds["1GZR"],
    pdb: "1GZR", method: "X-ray diffraction", chain: requireClaim("igf1-chain"),
    development: requireClaim("igf1-development") },
  { name: "IGF-2", length: 67, bonds: igfBonds["1IGL"],
    pdb: "1IGL", method: "Solution NMR", chain: requireClaim("igf2-chain"),
    development: requireClaim("igf2-development") },
] as const;

export const regulation = requireClaim("igf-gh-control");
export const receptors = [
  ["IGF1R", "Shared signaling", "igf-shared-receptor"],
  ["IR-A", "Insulin receptor", "igf-insulin-receptor"],
  ["IGF2R", "Clearance", "igf-clearance"],
].map(([name, role, key]) => ({ name, role, claim: requireClaim(key) }));

export const igfSources = [...new Set([
  regulation, ...factors.flatMap(f => [f.chain, f.development]),
  ...receptors.map(r => r.claim), ...proteins.map(p => p.profile),
].flatMap(claim => claim.sources))];
