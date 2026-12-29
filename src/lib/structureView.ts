import traces from "./traces.json";
import { isIgf, type Entry } from "./structureRecords";

export type Row = [chain: string, number: number, x: number, y: number, z: number, partners: string];
export const coordinates = traces as Record<Entry, Row[]>;

export function view(id: Entry, visible: string[], yaw: number, pitch: number, zoom: number) {
  const rows = coordinates[id].filter(r => visible.includes(r[0]));
  if (!rows.length) return [];
  return project(rows, !isIgf(id), visible, yaw, pitch, zoom, bounds(rows));
}

export function bounds(rows: Row[]) {
  const [cx, cy, cz] = [2,3,4].map(k => {
    const values = rows.map(r => Number(r[k]));
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  const radius = Math.max(...rows.map(r => Math.hypot(r[2]-cx,r[3]-cy,r[4]-cz)), 1);
  return { cx, cy, cz, radius };
}

export function project(rows: Row[], gh: boolean, visible: string[], yaw: number, pitch: number, zoom: number,
  { cx, cy, cz, radius }: ReturnType<typeof bounds>) {
  const scale = 228 * zoom / radius;
  const sin = Math.sin(yaw), cos = Math.cos(yaw), up = Math.sin(pitch), tilt = Math.cos(pitch);
  const points = rows.map(([chain, number, a, b, c, partners]) => {
    const [x,y,z] = gh ? [c-cz,a-cx,b-cy] : [a-cx,b-cy,c-cz];
    const depth = z*cos - x*sin;
    return {
      chain, number, contact: [...partners].some(p => visible.includes(p)),
      x: 250 + scale*(x*cos + z*sin), y: 250 - scale*(y*tilt - depth*up),
      z: (depth*tilt + y*up) / radius,
    };
  });
  return points.flatMap((b, i) => {
    const a = points[i-1];
    if (!a || a.chain !== b.chain || a.number + 1 !== b.number) return [];
    return [{a, b, depth: (a.z+b.z)/2}];
  }).sort((a,b) => a.depth - b.depth);
}
