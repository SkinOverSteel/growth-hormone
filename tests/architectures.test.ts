import { expect, it } from 'vitest';
import { architectures, architecturePath, architectureSources } from '../src/lib/architectures';
import { getSource, products } from '../src/lib/data';
import { molecularPages } from '../src/lib/molecularPages';

it('includes both reference products and the complete long-acting catalogue', () => {
  const ids = architectures.map(a => a.id);
  expect(ids).toEqual(['genotropin', 'protropin', 'ngenla', 'skytrofa', 'sogroya']);
  expect(architectures.filter(a => a.product.class === 'long_acting').map(a => a.id).sort())
    .toEqual(products.filter(p => p.class === 'long_acting').map(p => p.id).sort());
  expect(molecularPages.some(page => page.url === architecturePath)).toBe(true);
});

it('links each drawing to its product evidence and regulatory documents', () => {
  for (const {product, findings} of architectures) {
    expect(findings.flatMap(f => f.sources)).toContain(product.label_source);
    expect(findings.every(f => f.tier === 'reference')).toBe(true);
  }
  expect(architectureSources).toContain('protropin-review-1985');
  expect(architectureSources).toContain('ema-ngenla-info');
  for (const id of architectureSources) expect(getSource(id).url).toMatch(/^https:\/\//);
});
