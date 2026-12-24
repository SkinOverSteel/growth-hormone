/** Pure client-side math. No records, no sourcing, no recommended amounts. */

export interface ReconstitutionInput {
  amount: number;
  diluentMl: number;
  drawAmount: number;
  syringeUnitsPerMl: number;
}

export interface ReconstitutionResult {
  concentrationPerMl: number;
  drawVolumeMl: number;
  syringeUnits: number;
}

export function reconstitution(input: ReconstitutionInput): ReconstitutionResult {
  const { amount, diluentMl, drawAmount, syringeUnitsPerMl } = input;
  if (![amount, diluentMl, drawAmount, syringeUnitsPerMl].every((n) => Number.isFinite(n) && n > 0)) {
    throw new Error("All values must be positive numbers.");
  }
  const concentrationPerMl = amount / diluentMl;
  const drawVolumeMl = drawAmount / concentrationPerMl;
  const syringeUnits = drawVolumeMl * syringeUnitsPerMl;
  return { concentrationPerMl, drawVolumeMl, syringeUnits };
}

export interface ZScoreInput {
  value: number;
  mean: number;
  sd: number;
}

export interface LmsInput {
  value: number;
  l: number;
  m: number;
  s: number;
}

export function zScoreSds(input: ZScoreInput): number {
  const { value, mean, sd } = input;
  if (![value, mean, sd].every(Number.isFinite) || sd <= 0) {
    throw new Error("Value, mean, and a positive SD are required.");
  }
  return (value - mean) / sd;
}

/** Cole LMS SDS. L, M, and S must come from the reporting laboratory. */
export function lmsSds(input: LmsInput): number {
  const { value, l, m, s } = input;
  if (![value, l, m, s].every(Number.isFinite) || value <= 0 || m <= 0 || s <= 0) {
    throw new Error("Value, M, and S must be positive; L must be a finite number.");
  }
  if (l === 0) return Math.log(value / m) / s;
  return (Math.pow(value / m, l) - 1) / (l * s);
}

export function formatFigure(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return "—";
  return Number(value.toPrecision(digits)).toString();
}
