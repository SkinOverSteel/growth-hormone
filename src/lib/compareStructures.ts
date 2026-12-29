import { referenceRange, isIgf, igfBonds, type Entry } from "./structureRecords";
import { bounds, coordinates, project, type Row } from "./structureView";

type Vec = [number, number, number];
const xyz = (r: Row): Vec => [r[2], r[3], r[4]];
const subtract = (a: Vec, b: Vec): Vec => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const mean = (points: Vec[]) => [0,1,2].map(i =>
  points.reduce((sum, p) => sum+p[i], 0)/points.length) as Vec;

function anchors(id: keyof typeof igfBonds) {
  return igfBonds[id].flat().map(n => xyz(coordinates[id].find(row => row[1] === n)!));
}

// Horn's unit quaternion fit. A positive shift makes power iteration select
// the largest algebraic eigenvalue. Rotation and translation only.
function fit(moving: Vec[], fixed: Vec[]) {
  const from = mean(moving), to = mean(fixed);
  const a = moving.map(p => subtract(p,from)), b = fixed.map(p => subtract(p,to));
  const [[xx,xy,xz],[yx,yy,yz],[zx,zy,zz]] = [0,1,2].map(i =>
    [0,1,2].map(j => a.reduce((s,p,k) => s+p[i]*b[k][j],0)));
  const matrix = [
    [xx+yy+zz, yz-zy, zx-xz, xy-yx],
    [yz-zy, xx-yy-zz, xy+yx, zx+xz],
    [zx-xz, xy+yx, yy-xx-zz, yz+zy],
    [xy-yx, zx+xz, yz+zy, zz-xx-yy],
  ];
  const shift = Math.hypot(...matrix.flat());
  let q = [1,0,0,0];
  for (let i=0; i<256; i++) {
    const next = matrix.map((row,k) => row.reduce((s,v,j) => s+v*q[j],shift*q[k]));
    const norm = Math.hypot(...next);
    q = next.map(v => v/norm);
  }
  const [w,x,y,z] = q;
  return (p: Vec): Vec => {
    const [u,v,t] = subtract(p,from);
    return [
      to[0]+(1-2*(y*y+z*z))*u+2*(x*y-z*w)*v+2*(x*z+y*w)*t,
      to[1]+2*(x*y+z*w)*u+(1-2*(x*x+z*z))*v+2*(y*z-x*w)*t,
      to[2]+2*(x*z-y*w)*u+2*(y*z+x*w)*v+(1-2*(x*x+y*y))*t,
    ];
  };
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
