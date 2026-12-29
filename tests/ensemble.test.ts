import { it, expect } from "vitest";
import snapshot from "../src/lib/ensemble.json";
import { coordinates } from "../src/lib/structureView";
import { models, core, projectModels, spread } from "../src/lib/ensemble";

it("preserves the atlas trace and the geometry of all 20 models",()=>{
  expect(snapshot[0]).toEqual(coordinates["1IGL"].map(row=>row.slice(2,5)));
  expect(models).toHaveLength(20);
  expect(spread.filter((_,i)=>core(i+1))).toHaveLength(46);
  const distance = (a:number[],b:number[])=>Math.hypot(...a.map((v,i)=>v-b[i]));
  models.forEach((row,m)=>{
    expect(row).toHaveLength(67);
    row.forEach((p,i)=>expect(distance(p,row[0])).toBeCloseTo(distance(snapshot[m][i],snapshot[m][0]),8));
  });
});

it("matches the equivalent pairwise variance at every position",()=>{
  spread.forEach((value,i)=>{
    let sum = 0;
    for (const a of models) for (const b of models)
      sum += a[i].reduce((acc,x,k)=>acc+(x-b[i][k])**2,0);
    expect(value).toBeCloseTo(Math.sqrt(sum/(2*models.length**2)),9);
  });
});

it("keeps projected points inside the frame when rotated",()=>{
  for(const angle of [0,1,Math.PI,-Math.PI/2]){
    const values = projectModels(angle,angle/2).flat().flatMap(p=>p.split(",").map(Number));
    expect(values.every(v=>v>=20 && v<=480)).toBe(true);
  }
});
