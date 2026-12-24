# Methodology

## Evidence tiers

A tier records **where a claim comes from**, not how confident we are in it. How recently a source was checked is recorded separately, in its `accessed` date.

| Tier | Meaning |
| --- | --- |
| `reference` | Laws, regulator documents, approved labeling, curated scientific databases |
| `clinical` | Studies in humans |
| `preclinical` | Animal, cell, or biochemical studies |
| `third_party` | Independent laboratory or analytical results |
| `vendor_reported` | Statements by a seller about its own product |
| `community` | Forums, anecdotes, and self-reports |

This repository accepts the first four tiers. The last two are defined so that such claims can be recognized and turned away.

A claim never gets a higher tier than its sources support. Preprints are not accepted yet; how to tier them is undecided.

## Rules for claims

1. One claim, one statement. Split anything joined by "and" that needs separate sources.
2. Paraphrase. Do not paste text from papers or labels.
3. Cite the primary source where one exists.
4. State limits inside the claim, such as species, population, or jurisdiction.

## Reading the product table

- **`label_initial_us_approval` is usually not the brand's approval date.** It is the year printed on the label, which generally refers to the active ingredient. That is why several competing somatropin brands all show 1987.
- **`label_source` links to a label.** The current label always overrides this repository.
- **Inclusion does not mean a product is on the market.** Marketing status is not tracked yet.
- **A DailyMed listing is not proof of FDA approval.** Searching DailyMed for "somatropin" also returns homeopathic sprays, creams, and gels. Only products with prescription biologic labeling belong in the table.

## Residue numbering

Positions follow the 217-residue UniProt precursor unless marked "mature". Subtract 26 to convert to mature numbering.
