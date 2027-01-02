# growth-hormone

Growth hormone is one of the most studied protein hormones in medicine, and one of the most heavily marketed. This project keeps the two apart.

This repository holds the data behind [growth-hormone.com](https://growth-hormone.com): a source-linked reference on human growth hormone and the GH/IGF-1 axis. Every claim points to its source and states what kind of evidence it is.

## What's here

| Path | Contents |
| --- | --- |
| [`data/products.json`](data/products.json) | US growth hormone products, including discontinued and historical records |
| [`data/claims.json`](data/claims.json) | Individual statements, each with an evidence tier and sources |
| [`data/trials.json`](data/trials.json) | Registered trial records, each pointing at a ClinicalTrials.gov source |
| [`data/sources.json`](data/sources.json) | Every source cited by the data files |
| [`docs/methodology.md`](docs/methodology.md) | Evidence tiers, source rules, and what a record does not mean |
| [`docs/privacy.md`](docs/privacy.md) | What the site measures, what it stores in the browser, and what it does not collect |
| [`scripts/validate.mjs`](scripts/validate.mjs) | Checks that every record is complete and properly sourced |
| [`src/`](src/) | Static site that renders the data layer |

## Check the data

Requires Node 22.23.4 or later. Checking the data needs nothing to install:

```sh
npm run validate
```

The site needs an install:

```sh
npm install
npm run build
```

`npm run build`, `astro check`, `vitest run`, and `npm run validate` are the checks for the site.

## Evidence monitor

After `npm ci`, run `npm run evidence` to build the site and generate the private local review queue. Open `.editorial/dashboard.html` directly in a browser to compare scans and filter findings. Use `npm run evidence -- --offline` to check review dates without contacting publishers. The weekly GitHub workflow publishes counts only. See the [editorial review guide](docs/evidence-monitor.md).

## Scope

**Covered:** the molecule, approved products, laboratory assays, clinical trials, regulatory history, and evidence on male sexual health where it is often linked to growth hormone.

**Not covered:** dosing protocols, vendors, prices, or where to obtain anything. Pull requests that add these will be closed.

## Roadmap

- [x] Data model, methodology, and validation
- [x] First set of US-labeled products
- [x] Discontinued and historical products, including pituitary-derived hormone
- [x] GH and IGF-1 assays, and why results differ between labs
- [x] Registered trials, including those that failed or never reported
- [x] Regulatory timeline
- [x] Website
- [x] Renderer consolidation: one shared module for the two structure viewers ([scope](docs/site.md#renderer-consolidation))
- [ ] Evidence breadth beyond assay methodology
- [x] Citation monitoring and per-record review dates
- [x] Adult treatment guide: benefits, long-term safety, and results in healthy adults
- [x] First efficacy claims (height in childhood GH deficiency, Turner syndrome and idiopathic short stature)
- [x] Height results for children born small for gestational age and with Prader-Willi syndrome

## Contributing

Corrections are especially welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is under the [MIT License](LICENSE). Content in `data/` and `docs/` is under [CC BY 4.0](LICENSE-DATA).

## Disclaimer

This is an educational reference, not medical or legal advice. It does not sell, source, or recommend products, and it is not affiliated with any manufacturer or agency. Product names are trademarks of their owners.

## Privacy

The site uses Vercel Web Analytics. Vercel states that the tool collects page URL, referrer, filtered query parameters, approximate location, device, browser, and operating system for aggregated statistics, identifies a visit with a hash of the incoming request, and does not use cookies. A first load of the live site set no cookies. Vercel Analytics is the only third-party script this repository loads. Calculator pages do not load it.
