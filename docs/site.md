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
- Privacy page, which states what the site measures and what it stores in the browser
- Trials table and trial pages, which render `data/trials.json` and the linked `trials` claims

Presentational only, with no new data files:

- Reconstitution calculator
- IGF-1 SDS calculator

These two pages do unit conversion and arithmetic. They keep no records and recommend no amounts. Calculator inputs stay in the browser's localStorage. The reconstitution calculator converts IU amounts with `SOMATROPIN_IU_PER_MG = 3`, cites `gh-is-98-574-iu` for that ratio, and warns when a draw is below 0.02 mL. The IGF-1 calculator uses laboratory-supplied mean and SD, or L, M, and S, and links `igf1-sex-specific-6-18` and `igf1-age-puberty-bmi`. This site does not supply reference ranges or interpolated means. Dosing protocols, vendors, prices, and sourcing stay out of scope. If the calculators are unwanted, delete `src/pages/calculators/`, `src/lib/calculators.ts`, and `tests/calculators.test.ts`, and remove the nav link.

The `/privacy` page describes localStorage, Vercel Web Analytics page views, and the absence of server-side records of calculator inputs.
These two pages do unit conversion and arithmetic. They keep no records and recommend no amounts. The reconstitution calculator converts IU amounts with `SOMATROPIN_IU_PER_MG = 3`, links claim `gh-is-98-574-iu` as its one source exception, and warns when a draw is below 0.02 mL. The IGF-1 SDS page links `igf1-sex-specific-6-18` and `igf1-age-puberty-bmi` where it notes that reference ranges vary. The IGF-1 calculator uses laboratory-supplied mean and SD, or L, M, and S. This site does not supply reference ranges or interpolated means. Dosing protocols, vendors, prices, and sourcing stay out of scope. If the calculators are unwanted, delete `src/pages/calculators/`, `src/lib/calculators.ts`, and `tests/calculators.test.ts`, and remove the nav link.

Protocol, risk, and vendor pages are not part of this milestone.

## Cloudflare Pages

This repository includes Pages config and does not deploy.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node | 20 or later |

Retired claim ids redirect from `vercel.json`. `permanent: true` on Vercel is a 308, so the redirect uses `statusCode: 301`. `public/_redirects` keeps the same map for the unused Pages config.

The build writes `sitemap.xml` from the route set and omits topic and tier filter URLs that have no claims. Each URL carries a `lastmod` date from the newest `accessed` date among its sources. `robots.txt` points at `https://growth-hormone.com/sitemap.xml`.

The privacy policy is in [`docs/privacy.md`](privacy.md) and on [`/privacy`](https://growth-hormone.com/privacy).
