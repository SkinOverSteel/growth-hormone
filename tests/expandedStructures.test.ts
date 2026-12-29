import { expect, it } from "vitest";
import { coordinates } from "../src/lib/structureView";
import { structures, isIgf } from "../src/lib/structureRecords";
import { residueInfo, positions } from "../src/lib/residueEvidence";
import { compare, canOverlay, coverage } from "../src/lib/compareStructures";

it("separates 1HGU archive conflicts from the engineered 1A22 substitution", () => {
  const differences = (id: "1HGU" | "1A22") => positions(id,"A").filter(r => r.reference).map(r => r.number);
  expect(differences("1HGU")).toEqual([11,29,47,50,66,67,74,91,109,138,144,148]);
  expect(differences("1A22")).toEqual([120]);
  expect(residueInfo("1A22","A120")).toMatchObject({name:"ARG",reference:"GLY"});
  expect(coverage("1HGU","A")).toEqual({count:186,total:191,gaps:["1","37–39","191"]});
});

it("keeps author numbering and reciprocal receptor neighbors in 1A22", () => {
  expect(coverage("1A22","B")).toEqual({count:192,total:238,gaps:["201–232","252–260","344–347","438"]});
  expect(residueInfo("1A22","B238")?.partner).toBe("B248");
  let count = 0;
  for (const [chain,n] of coordinates["1A22"]) {
    const key = chain+n;
    const contacts = residueInfo("1A22",key)!.contacts;
    for (const target of contacts) {
      expect(target[0]).not.toBe(chain);
      expect(residueInfo("1A22",target)?.contacts).toContain(key);
      if (chain === "A") count++;
    }
  }
  expect(count).toBe(75);
});

it("projects every ordered pair and permits only distinct IGF overlays", () => {
  const panels = structures.map(s => ({id:s.id,chains:s.chains.map(([c]) => c),yaw:.2,pitch:.6,zoom:1}));
  for (const a of panels) for (const b of panels) {
    expect(canOverlay(a.id,b.id)).toBe(a.id !== b.id && isIgf(a.id) && isIgf(b.id));
    for (const line of compare(a,b).flat()) {
      if (![line.a.x,line.a.y,line.b.x,line.b.y,line.depth].every(Number.isFinite)) throw Error(a.id+" / "+b.id);
    }
  }
  expect(canOverlay("1GZR","2GF1")).toBe(true);
  expect(coverage("2GF1","A")).toEqual({count:70,total:70,gaps:[]});
});

it("verifies the six checked-in snapshots against current PDB files",async () => {
  const {refreshStructures} = await import("../scripts/structures.mjs");
  await refreshStructures(true);
},105000);
