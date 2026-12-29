import { expect, it } from 'vitest';
import { alignment, compareAt, length20, length22 } from '../src/lib/variants';
import { mature } from '../src/lib/fold';

it('maps both sides of UniProt VSP_006200 and preserves the flanking residues', () => {
  expect(compareAt(31)).toMatchObject({ precursor:57, short:31, shortPrecursor:57 });
  expect(compareAt(32)).toMatchObject({ precursor:58, short:null, shortPrecursor:null });
  expect(compareAt(46)).toMatchObject({ precursor:72, short:null, shortPrecursor:null });
  expect(compareAt(47)).toMatchObject({ precursor:73, short:32, shortPrecursor:58 });
  expect(compareAt(191)).toMatchObject({ precursor:217, short:176, shortPrecursor:202 });
});

it('aligns all 176 retained residues once and keeps every selection visible', () => {
  expect([length22,length20]).toEqual([191,176]);
  const rows = Array.from({ length: length22 }, (_, i) => compareAt(i + 1));
  const shared = rows.filter(r => r.short !== null);
  expect(shared.map(r => r.short)).toEqual(Array.from({length:176}, (_,i) => i+1));
  expect(shared.map(r => r.code).join('')).toBe(mature.slice(0,31) + mature.slice(46));
  for (const row of rows) {
    const window = alignment(row.position);
    expect(window).toHaveLength(9);
    expect(window).toContainEqual(row);
  }
  for (const n of [0,192,1.5,NaN]) expect(() => compareAt(n)).toThrow(RangeError);
});
