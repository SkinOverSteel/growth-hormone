import { expect, it } from "vitest";
import { locate, regions, sequence } from "../src/lib/receptor";

it("covers every precursor position once and converts all mature positions",()=>{
  expect(sequence).toMatch(/^[ACDEFGHIKLMNPQRSTVWY]{638}$/);
  for(let n=1;n<=638;n++){
    expect(regions.filter(r=>r.start<=n && n<=r.end)).toHaveLength(1);
    const hit = locate(n)!;
    if(n<=18) expect(hit.mature).toBeNull();
    else expect(locate(n-18,true)).toEqual(hit);
  }
  for(const n of [0,-1,1.5,639,NaN]) expect(locate(n)).toBeUndefined();
  expect(locate(621,true)).toBeUndefined();
});

it("resolves domain boundaries and overlapping motifs",()=>{
  expect([18,19,264,265,288,289].map(n=>locate(n)?.region)).toEqual([
    "Signal peptide","Extracellular region","Extracellular region","Membrane helix","Membrane helix","Cytoplasmic tail",
  ]);
  expect(sequence.slice(296,305)).toBe("ILPPVPVPK");
  expect(locate(279,true)?.features).toEqual(["JAK2 binding region","Box 1 motif"]);
  expect(locate(306)?.features).toEqual(["JAK2 binding region"]);
});
