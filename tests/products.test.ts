import { expect, test } from 'vitest';
import { products } from '../src/lib/data';
import { matchesProduct } from '../src/components/productFilters';

test('filters intersect without using label year for missing approval dates', () => {
  const matching = (filters: Record<string, string>) => products.filter(p => matchesProduct(p, filters)).map(p => p.id);
  expect(matching({ status: '' })).toEqual(products.map(p => p.id));
  expect(matching({ status: 'listed', ingredient: 'somatropin', labeler: 'Eli Lilly and Company', class: 'somatropin', approval: 'missing' })).toEqual(['humatrope']);
  expect(matching({ status: 'withdrawn', approval: 'missing' })).not.toContain('asellacrin');
  expect(matching({ approval: 'pre-1982' })).toEqual(['asellacrin', 'crescormon']);
  expect(matching({ approval: '2008-01-23' })).toEqual(['accretropin']);
  expect(matching({ class: 'pituitary', ingredient: 'somatropin', labeler: 'Serono, Inc.' })).toEqual(['asellacrin']);
  expect(matching({ status: 'listed', class: 'pituitary' })).toEqual([]);
});
