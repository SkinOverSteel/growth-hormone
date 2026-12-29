import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { foldResidues, residueLocation } from '../src/lib/fold';

const artwork = (theme: string) => readFileSync(`public/fold-in-letters-${theme}.svg`, 'utf8');

it('maps the mature UniProt chain to the same 191 positions in both drawings', () => {
  const chain = foldResidues(artwork('light'));
  expect(chain).toEqual(foldResidues(artwork('dark')));
  expect(chain).toHaveLength(191);
  expect(chain[0]).toMatchObject({ code: 'F', x: 213.4, y: 1779.7 });
  expect(chain.at(-1)).toMatchObject({ code: 'F', estimated: true });
  expect(chain.filter(r => r.code === 'C').map(r => r.position)).toEqual([53, 165, 182, 189]);
  expect(chain.filter(r => r.estimated).map(r => r.position)).toEqual([148,149,150,151,152,153,191]);
  expect([1,2,3,4].map(h => chain.filter(r => r.helix === h).length)).toEqual([26,21,23,30]);
});

it('identifies the main helix boundaries in mature numbering', () => {
  const chain = foldResidues(artwork('light'));
  expect(residueLocation(1).precursor).toBe(27);
  expect(residueLocation(191).precursor).toBe(217);
  for (const [h, start, end] of [[1,9,34], [2,72,92], [3,106,128], [4,155,184]]) {
    const members = chain.filter(r => r.helix === h);
    expect(members[0].position).toBe(start);
    expect(members.at(-1)?.position).toBe(end);
    expect(residueLocation(start).annotation).toBe(`Helix ${h} · mature ${start}–${end}`);
    expect(residueLocation(start - 1).helix).toBe(0);
    expect(residueLocation(end + 1).helix).toBe(0);
  }
});
