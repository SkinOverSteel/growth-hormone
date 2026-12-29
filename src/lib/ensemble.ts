import snapshot from "./ensemble.json";
import { fit, mean, subtract, type Vec } from "./rigidFit";

export const core = (n:number) => (n>=5 && n<=28) || (n>=41 && n<=62);
const region = (points:Vec[]) => points.filter((_,i)=>core(i+1));
const raw = snapshot as Vec[][];
const reference = region(raw[0]);
const center = mean(reference);

export const models = raw.map(points => {
  const transform = fit(region(points),reference);
  return points.map(p=>subtract(transform(p),center));
});

// RMS distance to the centroid at each position across all deposited models.
export const spread = raw[0].map((_,i)=>{
  const points = models.map(row=>row[i]);
  const centroid = mean(points);
  return Math.sqrt(points.reduce((sum,p)=>sum+Math.hypot(...subtract(p,centroid))**2,0)/points.length);
});
export const peak = spread.indexOf(Math.max(...spread));
const scale = 230 / Math.max(...models.flat().map(p=>Math.hypot(...p)));

export function projectModels(yaw:number,pitch:number) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return models.map(model=>model.map(([x,y,z])=>[
    250+scale*(x*c+z*s),
    250-scale*(y*Math.cos(pitch)-(z*c-x*s)*Math.sin(pitch)),
  ].map(v=>v.toFixed(2)).join(",")));
}
