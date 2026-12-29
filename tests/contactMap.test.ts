import { expect, it } from "vitest";
import { rows, tracks } from "../src/lib/contactMap";
import { residueInfo } from "../src/lib/residueEvidence";

it("accounts for each reciprocal receptor contact exactly once",()=>{
  expect(rows).toHaveLength(191);
  expect(tracks.map(t=>[t.positions,t.pairs])).toEqual([[29,66],[16,43],[33,75]]);
  for (const {n,cells} of rows) for (const {id,chain,partners} of cells) {
    expect(new Set(partners.map(p=>p.key)).size).toBe(partners.length);
    for(const partner of partners) {
      expect(partner.chain).toBe(chain);
      expect(residueInfo(id,partner.key)?.contacts).toContain("A"+n);
    }
  }
});

it("separates receptor C from B and excludes gaps from comparisons",()=>{
  expect(rows.filter(r=>r.contact)).toHaveLength(50);
  expect(rows.filter(r=>r.shared)).toHaveLength(28);
  expect(rows.filter(r=>r.different)).toHaveLength(6);
  expect(rows.filter(r=>r.gap)).toHaveLength(13);
  expect(rows.every(r=>!r.gap || (!r.shared && !r.different))).toBe(true);
  expect(rows[119].cells.map(c=>[c.name,c.partners.map(p=>p.key)])).toEqual([
    ["GLY",[]],["GLY",["C104"]],["ARG",[]],
  ]);
});
