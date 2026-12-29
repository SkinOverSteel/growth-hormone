import { expect, it } from 'vitest';
import { mature } from '../src/lib/fold';
import { columnAt, somatrem, windowAt } from '../src/lib/recombinant';

it('places the single extra methionine before mature Phe 1', () => {
  expect(somatrem).toHaveLength(192);
  expect(columnAt(1)).toEqual({ position:1, code:'M', reference:null });
  expect(columnAt(2)).toEqual({ position:2, code:'F', reference:1 });
  expect(columnAt(192)).toEqual({ position:192, code:'F', reference:191 });
  expect(somatrem.slice(1)).toBe(mature);
});

it('keeps each selected position in a seven-column alignment without overrun', () => {
  for (let n = 1; n <= 192; n++) {
    const row = columnAt(n);
    const columns = windowAt(n);
    expect(columns).toHaveLength(7);
    expect(columns).toContainEqual(row);
    if (row.reference !== null) expect(row.code).toBe(mature[row.reference - 1]);
  }
  for (const n of [0, 193, NaN, 3.5]) expect(() => columnAt(n)).toThrow(RangeError);
});
