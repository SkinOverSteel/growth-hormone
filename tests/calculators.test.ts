import { describe, expect, it } from "vitest";
import { lmsSds, reconstitution, zScoreSds } from "../src/lib/calculators";

describe("reconstitution", () => {
  it("computes concentration, draw volume, and syringe units", () => {
    const result = reconstitution({
      amount: 10,
      diluentMl: 2,
      drawAmount: 1,
      syringeUnitsPerMl: 100,
    });
    expect(result.concentrationPerMl).toBe(5);
    expect(result.drawVolumeMl).toBe(0.2);
    expect(result.syringeUnits).toBe(20);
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
