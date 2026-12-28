# Reviewing the registry

The Trials Observatory is a selected series, not a population estimate. Include a study only after reviewing its ClinicalTrials.gov record and adding linked claims and sources. Registry results are not a publication search. Product links require an explicit brand in the intervention field.

`node scripts/registry-review.mjs` compares the curated studies with API v2. The Monday GitHub Action runs read-only. A failed request or a discrepancy fails the check; review the logs and full source record before changing data. The action never writes to the website. A green check does not change the published review date.

After checking discrepancies, update the affected trial, claims and sources together. Run `node scripts/registry-review.mjs --snapshot` and review its JSON output before replacing `src/lib/registry.json`. It records the API check date, last posted updates and PubMed references marked RESULT or DERIVED, without inferring which outcomes were reported. Source access dates describe the editorial data review, separately from the API check. Add changes to `/updates` and rerun the site checks.
