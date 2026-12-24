# Site

The site is a static Astro build of the data layer. It reads `data/*.json` at build time.

## Scope

In scope, because they render existing records:

- Products, including discontinued and historical records
- Claims
- Sources
- Molecule page, which restates the three `molecule` claims

Presentational only, with no new data files:

- Reconstitution calculator
- IGF-1 SDS calculator

These two pages do unit conversion and arithmetic. They keep no records, cite no sources, and recommend no amounts. Dosing protocols, vendors, prices, and sourcing stay out of scope. If the calculators are unwanted, delete `src/pages/calculators/`, `src/lib/calculators.ts`, and `tests/calculators.test.ts`, and remove the nav link.

Protocol, risk, and vendor pages are not part of this milestone.

## Cloudflare Pages

This repository includes Pages config and does not deploy.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node | 20 or later |
