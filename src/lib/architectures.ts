import { getClaim, getProduct } from "./data";

export const architecturePath = "/molecule/products";

const designs = [
  ["genotropin", "Reference sequence", "somatropin-191"],
  ["protropin", "Extra methionine", "somatrem-192", "protropin-withdrawn"],
  ["ngenla", "Peptide fusion", "ngenla-fusion", "ngenla-duration"],
  ["skytrofa", "Gradual release", "skytrofa-carrier", "skytrofa-release"],
  ["sogroya", "Reversible albumin binding", "sogroya-side-chain", "sogroya-albumin"],
] as const;

export const architectures = designs.map(([id, title, ...ids]) => {
  const product = getProduct(id);
  if (!product) throw new Error(`Missing architecture product: ${id}`);
  const findings = ids.map(key => {
    const claim = getClaim(key);
    if (!claim) throw new Error(`Missing architecture claim: ${key}`);
    return claim;
  });
  return { id, title, product, findings };
});

export const architectureSources = [...new Set(architectures.flatMap(a =>
  a.findings.flatMap(f => f.sources)
))];
