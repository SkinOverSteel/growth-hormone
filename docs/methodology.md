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

- **`label_initial_us_approval` is usually not the brand's approval date.** When a product has a label in this data set, it is the year printed on that label, which generally refers to the active ingredient. That is why several competing somatropin brands all show 1987.
- **`label_initial_us_approval` is `null` when no label year is recorded.** Historical products without a label in this data set use `null`. FDA lists Asellacrin and Crescormon initial approval as pre-1982; that phrase is not stored as a year. Regulator approval dates, when known, are recorded as claims.
- **`label_source` is the record used for the product row.** For currently labeled products it is a label, and the current label always overrides this repository. For historical products it is a regulator or program record, such as a Purple Book page, a Federal Register withdrawal notice, or the NIDDK NHPP page.
- **`status` records marketing or approval state, not safety.** `listed` means the product remains in the current labeled set and FDA Purple Book still shows at least one prescription presentation. `discontinued` means marketing has stopped, or Purple Book lists every presentation as discontinued, while this data set does not record an FDA withdrawal of the application. `withdrawn` means FDA withdrew approval of the application.
- **A DailyMed listing is not proof of FDA approval.** Searching DailyMed for "somatropin" also returns homeopathic sprays, creams, and gels. Only products with prescription biologic labeling, or historical products documented by a regulator or program record, belong in the table.
- **Norditropin NDA 019721 is not a separate row.** FDA withdrew that application in 2009. The current Norditropin product is a different application.

## Residue numbering

Positions follow the 217-residue UniProt precursor unless marked "mature". Subtract 26 to convert to mature numbering.
