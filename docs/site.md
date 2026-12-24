# Site

The site is a static Astro build of the data layer. It reads `data/*.json` at build time.

## Scope

In scope, because they render existing records:

- Products, including discontinued and historical records
- Claims
- Sources
- Molecule page, which restates the `molecule` claims
- Assays page, which restates the `assays` claims
- Trials page, which restates the `trials` claims

Presentational only, with no new data files:

- Reconstitution calculator
- IGF-1 SDS calculator

These two pages do unit conversion and arithmetic. They keep no records and recommend no amounts. Calculator inputs stay in the browser's localStorage. The reconstitution calculator converts IU amounts with `SOMATROPIN_IU_PER_MG = 3`, cites `gh-is-98-574-iu` for that ratio, and warns when a draw is below 0.02 mL. The IGF-1 calculator uses laboratory-supplied mean and SD, or L, M, and S, and links `igf1-sex-specific-6-18` and `igf1-age-puberty-bmi`. This site does not supply reference ranges or interpolated means. Dosing protocols, vendors, prices, and sourcing stay out of scope. If the calculators are unwanted, delete `src/pages/calculators/`, `src/lib/calculators.ts`, and `tests/calculators.test.ts`, and remove the nav link.

The `/privacy` page describes localStorage, Vercel Web Analytics page views, and the absence of server-side records of calculator inputs.

Protocol, risk, and vendor pages are not part of this milestone.

## Cloudflare Pages

This repository includes Pages config and does not deploy.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node | 20 or later |

Retired claim ids redirect with `public/_redirects`. The live host also reads the same map from `vercel.json`.

The build writes `sitemap.xml` from the route set. `robots.txt` points at `https://growth-hormone.com/sitemap.xml`.
