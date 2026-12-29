import { referenceRange, isIgf, igfBonds, type Entry } from "./structureRecords";
import { bounds, coordinates, project, type Row } from "./structureView";

import { fit, subtract, type Vec } from "./rigidFit";
const xyz = (r: Row): Vec => [r[2], r[3], r[4]];

function anchors(id: keyof typeof igfBonds) {
  return igfBonds[id].flat().map(n => xyz(coordinates[id].find(row => row[1] === n)!));
}

const fixed = anchors("1GZR"), moving = anchors("1IGL");
const align = fit(moving,fixed);
export const anchorRmsd = Math.sqrt(moving.reduce((s,p,i) =>
  s + Math.hypot(...subtract(align(p),fixed[i])) ** 2, 0) / fixed.length);

const alignSolution = fit(anchors("2GF1"),fixed);
export const aligned: Record<Entry,Row[]> = {
  ...coordinates,
  "2GF1": coordinates["2GF1"].map(r => [r[0], r[1], ...alignSolution(xyz(r)),r[5]]),
  "1IGL": coordinates["1IGL"].map(r => [r[0], r[1], ...align(xyz(r)), r[5]]),
};
export interface Panel {
  id: Entry;
  chains: string[];
  yaw: number;
  pitch: number;
  zoom: number;
}

export function canOverlay(a: Entry,b: Entry) {
  return a !== b && isIgf(a) && isIgf(b);
}

export function compare(a: Panel, b: Panel) {
  const pair = [a,b];
  const traces = pair.map(p => aligned[p.id].filter(row => p.chains.includes(row[0])));
  const frames = traces.map(bounds);
  if (canOverlay(a.id,b.id)) {
    const common = bounds(traces.flat());
    frames.fill(common);
  }
  const radius = Math.max(...frames.map(f => f.radius));
  return pair.map((p,i) => project(traces[i],!isIgf(p.id),p.chains,p.yaw,p.pitch,p.zoom,
    {...frames[i],radius}));
}

export function coverage(id: Entry, chain: string) {
  const [start,end] = referenceRange(id,chain);
  const seen = new Set(coordinates[id].filter(r => r[0] === chain).map(r => r[1]));
  const gaps: string[] = [];
  for (let n=start; n<=end; n++) {
    if (seen.has(n)) continue;
    const first = n;
    while (n<end && !seen.has(n+1)) n++;
    gaps.push(first === n ? String(n) : first+"–"+n);
  }
  return { count: seen.size, total: end-start+1, gaps };
}
