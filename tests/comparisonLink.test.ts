import { expect, it } from 'vitest';
import { comparisonUrl, initialPosition } from '../src/lib/comparisonLink';

it('restores every reference coordinate on its own comparison page', () => {
  for (const [path, maximum, fallback] of [
    ['/molecule/variants', 191, 47],
    ['/molecule/191-vs-192', 192, 1],
  ] as const) {
    for (let position = 1; position <= maximum; position++) {
      const url = new URL(comparisonUrl(path, position), 'https://growth-hormone.com');
      expect(url.pathname).toBe(path);
      expect(url.hash).toBe('#compare');
      expect(initialPosition(url.search, maximum, fallback)).toBe(position);
    }
    for (const value of ['', '0', '-1', '1.5', '2e1', '07', '3&position=4', String(maximum+1)]) {
      expect(initialPosition('?position=' + value, maximum, fallback)).toBe(fallback);
    }
    expect(initialPosition('', maximum, fallback)).toBe(fallback);
  }
});
