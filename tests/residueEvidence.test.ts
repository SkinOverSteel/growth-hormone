import { expect, it } from "vitest";
import { residueInfo, positions, pick } from "../src/lib/residueEvidence";
import { coordinates } from "../src/lib/structureView";
import { structures } from "../src/lib/structureRecords";

it("maps every resolved point to an author residue and omits missing coordinates", () => {
  for (const model of structures) {
    const ids = model.chains.flatMap(([chain]) => positions(model.id,chain))
      .filter(r => r.resolved).map(r => r.key);
    expect(ids).toEqual(coordinates[model.id].map(r => r[0]+r[1]));
  }
  expect(positions("3HHR","A")).toHaveLength(191);
  expect(positions("1GZR","B")).toHaveLength(70);
  expect(positions("1IGL","A")).toHaveLength(67);
  expect(residueInfo("3HHR","A191")).toMatchObject({name:"PHE",resolved:false,location:{precursor:217}});
  expect(residueInfo("3HHR","A150")?.resolved).toBe(false);
  expect(residueInfo("1GZR","B36")?.resolved).toBe(false);
  for (const key of ["A192","A0","B1","D33","A-1","A2.3"]) expect(residueInfo("3HHR",key)).toBeUndefined();
});

it("pairs cysteines in both directions for the hormone and receptor chains", () => {
  for (const model of structures) {
    const bonded = model.chains.flatMap(([chain]) => positions(model.id,chain)).filter(r => r.partner);
    expect(bonded).toHaveLength(model.id === "3HHR" ? 16 : model.id === "1A22" ? 10 : model.id === "1HGU" ? 4 : 6);
    for (const r of bonded) {
      expect(r.name).toBe("CYS");
      expect(residueInfo(model.id,r.partner!)?.partner).toBe(r.key);
    }
  }
});

it("agrees with the existing chain overlay and resolves every opposing residue", () => {
  let count = 0;
  for (const [chain,n,,,,partners] of coordinates["3HHR"]) {
    const key = chain+n;
    const near = residueInfo("3HHR",key)!.contacts;
    expect([...new Set(near.map(k => k[0]))].sort().join("")).toBe(partners);
    expect(new Set(near).size).toBe(near.length);
    for (const other of near) {
      expect(residueInfo("3HHR",other)?.contacts).toContain(key);
      if (chain === "A") count++;
    }
  }
  expect(count).toBe(109);
});

it("picks the nearest visible projection and breaks ties by depth", () => {
  const a = {chain:"A", number:53, x:15, y:22, z:0};
  const b = {...a, chain:"B", z:1};
  expect(pick([a,b],15,22,8)).toBe("B53");
  expect(pick([a,{...b,x:18}],15,22,8)).toBe("A53");
  expect(pick([a,b],55,24,8)).toBeUndefined();
});
