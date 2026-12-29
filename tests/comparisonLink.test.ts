import { expect, it } from 'vitest';
import { bindComparison, comparisonUrl, initialPosition } from '../src/lib/comparisonLink';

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

it('keeps the selected residue independent of copy feedback when the copy control comes first', () => {
  const feedback = { textContent: 'Link copied' };
  const summary = { textContent: 'Position 47' };
  const link = { href: '' };
  const attributes = new Map<string, string>();
  const elements: Record<string, unknown> = {
    '[data-copy-status]': feedback,
    '[role=status]': feedback,
    '[data-position-link]': link,
    '[data-copy-position]': { addEventListener() {} },
    '[data-residue-summary]': summary,
    'input[type="range"]': { setAttribute: (key: string, value: string) => attributes.set(key, value) },
  };
  const root = { querySelector: (key: string) => elements[key] } as unknown as HTMLElement;
  const update = bindComparison(root, '/molecule/variants');
  for (const position of [32, 46, 47]) {
    const description = `Selected position ${position}`;
    update(position, description);
    expect(summary.textContent).toBe(description);
    expect(attributes.get('aria-valuetext')).toBe(description);
    expect(link.href).toBe(comparisonUrl('/molecule/variants', position));
    expect(feedback.textContent).toBe('');
    feedback.textContent = 'Link copied';
    expect(summary.textContent).toBe(description);
  }
});
