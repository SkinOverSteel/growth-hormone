import { getClaim } from "./data";

export const axisTitle = "GH/IGF-1 endocrine axis atlas";
const regions = [
  ["control", "Hypothalamus", "GHRH and somatostatin", 56, 8, 232, ["axis-ghrh", "axis-somatostatin"]],
  ["release", "Anterior pituitary", "GH pulses", 56, 112, 232, ["axis-gh-pulses"]],
  ["liver", "Liver", "Circulating IGF-1", 4, 226, 162, ["axis-igf1-production", "axis-liver"]],
  ["tissues", "Other tissues", "Local responses", 180, 226, 164, ["axis-local", "axis-lipolysis"]],
  ["transport", "Blood", "IGF-binding proteins", 4, 344, 190, ["axis-igfbps", "axis-ternary"]],
  ["feedback", "Negative feedback", "IGF-1 reduces GH release", 56, 455, 232, ["axis-igf1-feedback"]],
] as const;

export const regionsOfAxis = regions.map(([id, name, signal, x, y, width, ids], i) => ({
  id, name, signal, x, y, width, number: String(i + 1).padStart(2, "0"),
  claims: ids.map(key => {
    const claim = getClaim(key);
    if (!claim) throw new Error(`Missing axis claim: ${key}`);
    return claim;
  }),
}));
export const axisSources = [...new Set(regionsOfAxis.flatMap(region =>
  region.claims.flatMap(claim => claim.sources)
))];
