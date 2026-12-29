import { mature } from './fold';

// FDA NDA 19-107, Protropin review. The extra Met precedes mature position 1.
export const somatrem = 'M' + mature;

export function columnAt(position: number) {
  if (!Number.isInteger(position) || position < 1 || position > somatrem.length) {
    throw new RangeError('Expected a somatrem position from 1 to 192');
  }
  return {
    position,
    code: somatrem[position - 1],
    reference: position === 1 ? null : position - 1,
  };
}

export function windowAt(position: number) {
  const first = Math.max(1, Math.min(position - 3, somatrem.length - 6));
  return Array.from({ length: 7 }, (_, i) => columnAt(first + i));
}
