import { it, expect } from "vitest";
import { coordinates, view } from "../src/lib/structureView";
import { structures } from "../src/lib/structureRecords";
import { extract } from "../scripts/structures.mjs";

it("uses the first model and the inclusive heavy atom cutoff", () => {
  const pdb = [
    "ATOM      1  CA  PHE A   1       0.000   0.000   0.000  1.00 10.00           C",
    "ATOM      2  CA  GLU B  32       4.500   0.000   0.000  1.00 10.00           C",
    "ATOM      3  CA  GLU C  32       4.501   0.000   0.000  1.00 10.00           C",
    "ATOM      4  H   GLU C  32       3.000   0.000   0.000  1.00 10.00           H",
    "ENDMDL",
    "ATOM      5  CA  GLU C  33       1.000   0.000   0.000  1.00 10.00           C",
  ].join("\n");
  expect(extract("3HHR",pdb)).toEqual([["A",1,0,0,0,"B"],["B",32,4.5,0,0,"A"],["C",32,4.501,0,0,""]]);
});

it("preserves author chains, fitted rotations and unresolved breaks", () => {
  expect(structures.map(s => coordinates[s.id].length)).toEqual([573,61,67,186,372,70]);
  for (const s of structures) {
    const chains = s.chains.map(([id]) => id);
    expect([...new Set(coordinates[s.id].map(row => row[0]))]).toEqual(chains);
    const initial = view(s.id,chains,0,0,1);
    expect(initial.length).toBe({"3HHR":565,"1GZR":59,"1IGL":66,"1HGU":184,"1A22":366,"2GF1":69}[s.id]);
    const rotated = view(s.id,chains,1.7,-.84,1);
    expect(rotated).not.toEqual(initial);
    expect(view(s.id,chains,0,0,1)).toEqual(initial);
    for (const {a,b} of rotated) {
      expect(a.chain).toBe(b.chain);
      expect(b.number-a.number).toBe(1);
      expect([a.x,b.x,a.y,b.y].every(n => n > 0 && n < 500)).toBe(true);
    }
  }
});

it("shows only contacts between visible partners", () => {
  function contacts(chains: string[]) {
    const segments = view("3HHR",chains,0,0,1);
    return new Set(segments.flatMap(({a,b}) => [a,b]).filter(p => p.contact).map(p => p.chain+p.number)).size;
  }
  expect(contacts(["A","B","C"])).toBe(100);
  expect(contacts(["A","B"])).toBe(59);
  expect(contacts(["A","C"])).toBe(41);
  expect(contacts(["B","C"])).toBe(0);
  expect(contacts(["A"])).toBe(0);
});
