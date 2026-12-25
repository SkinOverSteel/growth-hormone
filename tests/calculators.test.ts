import { describe, expect, it } from "vitest";
import {
  SMALL_DRAW_ML,
  SOMATROPIN_IU_PER_MG,
  lmsSds,
  reconstitution,
  zScoreSds,
} from "../src/lib/calculators";

describe("reconstitution", () => {
  it("computes concentration, draw volume, and syringe units", () => {
    const result = reconstitution({
      amount: 10,
      diluentMl: 2,
      drawAmount: 1,
      syringeUnitsPerMl: 100,
    });
    expect(result.amountMg).toBe(10);
    expect(result.drawMg).toBe(1);
    expect(result.concentrationPerMl).toBe(5);
    expect(result.drawVolumeMl).toBe(0.2);
    expect(result.syringeUnits).toBe(20);
    expect(result.smallDraw).toBe(false);
  });

  it("converts IU amounts with 3 IU per mg", () => {
    expect(SOMATROPIN_IU_PER_MG).toBe(3);
    const result = reconstitution({
      amount: 30,
      amountUnit: "iu",
      diluentMl: 2,
      drawAmount: 3,
      drawUnit: "iu",
      syringeUnitsPerMl: 100,
    });
    expect(result.amountMg).toBe(10);
    expect(result.drawMg).toBe(1);
    expect(result.concentrationPerMl).toBe(5);
    expect(result.concentrationIuPerMl).toBe(15);
    expect(result.drawVolumeMl).toBe(0.2);
  });

  it("warns when the draw volume is below 0.02 mL", () => {
    const result = reconstitution({
      amount: 10,
      diluentMl: 1,
      drawAmount: 0.1,
      syringeUnitsPerMl: 100,
    });
    expect(result.drawVolumeMl).toBe(0.01);
    expect(result.smallDraw).toBe(true);
    expect(SMALL_DRAW_ML).toBe(0.02);
  });

  it("rejects non-positive inputs", () => {
    expect(() =>
      reconstitution({ amount: 0, diluentMl: 1, drawAmount: 1, syringeUnitsPerMl: 100 }),
    ).toThrow(/positive/);
  });
});

describe("IGF-1 SDS", () => {
  it("computes a z-score from mean and SD", () => {
    expect(zScoreSds({ value: 120, mean: 100, sd: 10 })).toBe(2);
  });

  it("computes LMS SDS, including the L = 0 case", () => {
    expect(lmsSds({ value: 100, l: 0, m: 100, s: 0.2 })).toBe(0);
    const sds = lmsSds({ value: 150, l: 1, m: 100, s: 0.25 });
    expect(sds).toBeCloseTo(2);
  });
});
