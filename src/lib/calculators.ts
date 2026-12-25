/** Pure client-side math. No records and no recommended amounts. */

/** Somatropin conversion used when an entered amount is in international units. */
export const SOMATROPIN_IU_PER_MG = 3;

/** Warn when a calculated draw is smaller than this volume. */
export const SMALL_DRAW_ML = 0.02;

export type AmountUnit = "mg" | "iu";

export interface ReconstitutionInput {
  amount: number;
  amountUnit?: AmountUnit;
  diluentMl: number;
  drawAmount: number;
  drawUnit?: AmountUnit;
  syringeUnitsPerMl: number;
}

export interface ReconstitutionResult {
  amountMg: number;
  drawMg: number;
  concentrationPerMl: number;
  concentrationIuPerMl: number;
  drawVolumeMl: number;
  syringeUnits: number;
  smallDraw: boolean;
}

function toMg(amount: number, unit: AmountUnit): number {
  return unit === "iu" ? amount / SOMATROPIN_IU_PER_MG : amount;
}

export function reconstitution(input: ReconstitutionInput): ReconstitutionResult {
  const amountUnit = input.amountUnit ?? "mg";
  const drawUnit = input.drawUnit ?? "mg";
  const { amount, diluentMl, drawAmount, syringeUnitsPerMl } = input;
  if (![amount, diluentMl, drawAmount, syringeUnitsPerMl].every((n) => Number.isFinite(n) && n > 0)) {
    throw new Error("All values must be positive numbers.");
  }
  const amountMg = toMg(amount, amountUnit);
  const drawMg = toMg(drawAmount, drawUnit);
  const concentrationPerMl = amountMg / diluentMl;
  const drawVolumeMl = drawMg / concentrationPerMl;
  const syringeUnits = drawVolumeMl * syringeUnitsPerMl;
  return {
    amountMg,
    drawMg,
    concentrationPerMl,
    concentrationIuPerMl: concentrationPerMl * SOMATROPIN_IU_PER_MG,
    drawVolumeMl,
    syringeUnits,
    smallDraw: drawVolumeMl < SMALL_DRAW_ML,
  };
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
