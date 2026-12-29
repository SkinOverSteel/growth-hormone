import { mature, residueLocation } from './fold';

// UniProt P01241-2, VSP_006200. Coordinates here use mature P01241-1.
export const start = 32;
export const end = 46;
export const omitted = end - start + 1;
export const length22 = mature.length;
export const length20 = length22 - omitted;

export function compareAt(position: number) {
  if (!Number.isInteger(position) || position < 1 || position > length22) {
    throw new RangeError('Expected a mature 22 kDa position');
  }
  const short = position < start ? position : position > end ? position - omitted : null;
  return {
    code: mature[position - 1],
    position,
    precursor: residueLocation(position).precursor,
    short,
    shortPrecursor: short === null ? null : residueLocation(short).precursor,
  };
}

export function alignment(position: number) {
  const first = Math.max(1, Math.min(position - 4, length22 - 8));
  return Array.from({ length: 9 }, (_, i) => compareAt(first + i));
}
