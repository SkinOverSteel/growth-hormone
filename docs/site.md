# Site

The site is a static Astro build of the data layer. It reads `data/*.json` at build time.

The independent edition pairs the searchable homepage with an interactive molecular illustration. `/axis` presents sourced adult physiology; `/products#compare` compares records without ranking them. `/updates` groups source checks automatically and keeps dated editorial notes separately. Add new editorial entries there when a release changes the evidence or corrects a record. Do not advance access dates for design changes.

Run `node scripts/check-edition.mjs` after `npm run build` to verify the publication links and controls.

## Scope

In scope, because they render existing records:

- Products, including discontinued and historical records
- Regulatory history, which lists withdrawn and discontinued product records already in the data
- Claims
- Sources
- Molecule page, which restates the `molecule` claims and shows one illustration of the fold
- Assays page, which restates the `assays` claims
- Trials page, which restates the `trials` claims
- Privacy page, which states what the site measures and what it stores in the browser
- Trials table and trial pages, which render `data/trials.json` and the linked `trials` claims
- Header search, which opens from the search icon and indexes Products, Claims, Sources, Molecule, Assays, and Trials
- Header navigation with five links: Products, Claims, Trials, Archive, and Calculators. The footer lists every section, grouped as Reference, Science, and Tools
- Theme choice in the footer (Auto, Light, Dark). Auto clears the stored choice and follows the system setting

Presentational only, with no new data files:

- Reconstitution calculator
- IGF-1 SDS calculator

These two pages do unit conversion and arithmetic. They keep no records and recommend no amounts. Calculator pages do not load Vercel Web Analytics. Calculator inputs stay in the browser's localStorage. The reconstitution calculator converts IU amounts with `SOMATROPIN_IU_PER_MG = 3`, cites `gh-is-98-574-iu` for that ratio, and warns when a draw is below 0.02 mL. The IGF-1 calculator uses laboratory-supplied mean and SD, or L, M, and S, and links `igf1-sex-specific-6-18` and `igf1-age-puberty-bmi`. This site does not supply reference ranges or interpolated means. Dosing protocols, vendors, prices, and sourcing stay out of scope. If the calculators are unwanted, delete `src/pages/calculators/`, `src/lib/calculators.ts`, and `tests/calculators.test.ts`, and remove the nav link.

Protocol, risk, and vendor pages are not part of this milestone.

## Cloudflare Pages

This repository includes Pages config and does not deploy.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node | 20 or later |

Retired claim ids redirect from `vercel.json`. `permanent: true` on Vercel is a 308, so the redirect uses `statusCode: 301`. `public/_redirects` keeps the same map for the unused Pages config.

Response headers are set in `vercel.json`. Vercel does not read `public/_headers`, which keeps the same values for the unused Pages config.

The build writes `sitemap.xml` from the route set and omits topic and tier filter URLs that have no claims. A record URL carries a `lastmod` date from the newest `accessed` date among that record's sources. A collection URL takes the newest `accessed` date among its members. Pages with no record, such as the calculators, privacy, and methodology, use the build date. `robots.txt` points at `https://growth-hormone.com/sitemap.xml`. `llms.txt` at the site root lists the main pages for automated readers.

Claims filters accept more than one topic and more than one tier. Selected values are stored in the `/claims` query string so a filtered view can be shared or reloaded. Topic and tier pages contain only their own claims; changing a filter there opens `/claims` with the selection.

The methodology page is [`/methodology`](https://growth-hormone.com/methodology).

The privacy policy is in [`docs/privacy.md`](privacy.md) and on [`/privacy`](https://growth-hormone.com/privacy).
