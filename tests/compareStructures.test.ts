import { expect, it } from "vitest";
import { aligned, anchorRmsd, canOverlay, compare, coverage, type Panel } from "../src/lib/compareStructures";
import { coordinates } from "../src/lib/structureView";
import { igfBonds } from "../src/lib/structureRecords";

const left: Panel = {id:"1GZR",chains:["B"],yaw:0,pitch:0,zoom:1};
const right: Panel = {...left,id:"1IGL",chains:["A"]};

it("fits only the matched IGF cysteines and preserves all intrachain distances", () => {
  expect(canOverlay(left.id,right.id)).toBe(true);
  expect(canOverlay(right.id,left.id)).toBe(true);
  expect(canOverlay("3HHR",right.id)).toBe(false);
  expect(canOverlay(left.id,left.id)).toBe(false);
  expect(anchorRmsd).toBeCloseTo(1.07002,4);
  for (const id of ["1GZR","1IGL"] as const) {
    expect(igfBonds[id].flat().every(n => aligned[id].some(r => r[1] === n))).toBe(true);
  }
  const distance = (rows: typeof aligned["1IGL"], i: number, j: number) =>
    Math.hypot(rows[i][2]-rows[j][2], rows[i][3]-rows[j][3], rows[i][4]-rows[j][4]);
  const rows = aligned["1IGL"];
  for (let i=0;i<rows.length;i++) for (let j=0;j<i;j++) {
    expect(distance(rows,i,j)).toBeCloseTo(distance(coordinates["1IGL"],i,j),8);
  }
});

it("keeps the same IGF frames in reverse order and leaves gaps open", () => {
  const [a,b] = compare(left,right);
  expect(compare(right,left)).toEqual([b,a]);
  expect(a).toHaveLength(59);
  expect(b).toHaveLength(66);
  expect(a.every(s => s.b.number === s.a.number+1)).toBe(true);
  const [rotated,stationary] = compare({...left,yaw:1,zoom:1.2},right);
  expect(rotated).not.toEqual(a);
  expect(stationary).toEqual(b);
});

it("isolates independent chain selections at the same projection scale", () => {
  const [a,b] = compare({...left,id:"3HHR",chains:["A"]},{...right,id:"3HHR",chains:["C"]});
  expect(a.every(s => s.a.chain === "A")).toBe(true);
  expect(b.every(s => s.a.chain === "C")).toBe(true);
  expect(a).toHaveLength(182);
  expect(b).toHaveLength(191);
  expect(compare(left,{...left})[1]).toEqual(compare(left,{...left})[0]);
});

it("distinguishes reference lengths from deposited positions", () => {
  expect(coverage("3HHR","A")).toEqual({count:184,total:191,gaps:["148–153","191"]});
  expect(coverage("3HHR","B")).toEqual({count:195,total:205,gaps:["56–61","73–74","235–236"]});
  expect(coverage("3HHR","C")).toEqual({count:194,total:205,gaps:["56–61","73–77"]});
  expect(coverage("1GZR","B")).toEqual({count:61,total:70,gaps:["1–2","36–38","67–70"]});
  expect(coverage("1IGL","A")).toEqual({count:67,total:67,gaps:[]});
});
