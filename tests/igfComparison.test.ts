import { expect, it } from "vitest";
import { factors, igfPath, igfSources, receptors } from "../src/lib/igfComparison";
import { proteins } from "../src/lib/igfbp";
import { uniqueSources } from "../src/lib/data";
import { molecularPages } from "../src/lib/molecularPages";

it("keeps mature-chain coordinates consistent with the source records", () => {
  expect(factors.map(f => f.length)).toEqual([70, 67]);
  for (const f of factors) {
    expect(f.chain.sources).toContain("rcsb-" + f.pdb.toLowerCase());
    expect(f.chain.statement).toContain(String(f.length));
    expect(new Set(f.bonds.flat()).size).toBe(6);
    for (const [a, b] of f.bonds) {
      expect(a > 0 && a < b && b <= f.length).toBe(true);
      expect(f.chain.statement).toContain(`${a}–${b}`);
    }
    expect(f.development.tier).toBe("clinical");
  }
});

it("links all six carrier profiles and the three receptor records", () => {
  expect(proteins).toHaveLength(6);
  expect(receptors.map(r => r.name)).toEqual(["IGF1R", "IR-A", "IGF2R"]);
  for (const { profile } of proteins) {
    expect(igfSources).toEqual(expect.arrayContaining(profile.sources));
  }
  expect(uniqueSources(igfSources).map(s => s.id)).toEqual(igfSources);
  expect(molecularPages.filter(p => p.url === igfPath)).toHaveLength(1);
});
