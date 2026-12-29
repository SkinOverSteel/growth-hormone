import { getClaim } from "./data";

export const signalingPath = "/molecule/signaling";
const steps = [
  ["binding", "One hormone, two contacts", "ghr-complex"],
  ["membrane", "The receptor changes shape", "ghr-pair"],
  ["jak2", "JAK2 adds phosphate groups", "ghr-jak2"],
  ["stat5", "STAT5 reaches the nucleus", "ghr-stat5"],
] as const;

export const stages = steps.map(([id, title, key], index) => {
  const claim = getClaim(key);
  if (!claim) throw new Error(`Missing signaling claim: ${key}`);
  return { id, title, claim, number: String(index + 1).padStart(2, "0") };
});
export const signalingSources = [...new Set(stages.flatMap(s => s.claim.sources))];
