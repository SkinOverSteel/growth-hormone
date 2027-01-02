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
4. State limits inside the claim, such as species, population, or jurisdiction. When a claim carries a limit, record it in the optional `limits` field so the site can show it.

## Reading the product table

- **`label_year` is the year printed on a label in this data set.** It is optional. When present, it generally refers to the active ingredient, which is why several competing somatropin brands all show 1987. It is not the brand's approval date. Historical products without a label in this data set omit the field or store `null`.
- **`approval_date` is the regulator approval date when a source in this data set states one.** Use `YYYY-MM-DD` when the source gives a calendar date. Use `pre-1982` when FDA gives only that phrase. When a brand has had more than one application, use the earliest and record the others as claims. Omit the field when no source here states an approval date, or when regulator records conflict.
- **`label_source` is the record used for the product row.** For currently labeled products it is a label, and the current label always overrides this repository. For historical products it is a regulator or program record, such as a Purple Book page, a Federal Register withdrawal notice, or the NIDDK NHPP page.
- **`status` records marketing or approval state, not safety.** `listed` means the product remains in the current labeled set and FDA Purple Book still shows at least one prescription presentation. `discontinued` means marketing has stopped, or Purple Book lists every presentation as discontinued, while this data set does not record an FDA withdrawal of the application. `withdrawn` means FDA withdrew approval of the application.
- **A DailyMed listing is not proof of FDA approval.** Searching DailyMed for "somatropin" also returns homeopathic sprays, creams, and gels. Only products with prescription biologic labeling, or historical products documented by a regulator or program record, belong in the table.
- **Norditropin NDA 019721 is not a separate row.** FDA withdrew that application in 2009. The current Norditropin product is a different application.

## Assay sources

WHO International Standard instructions from NIBSC are treated as `reference`. The 2011 GH and IGF-I assay consensus and the 2016 Endocrine Society hypopituitarism guideline are treated as `clinical`. This repository has no separate tier for consensus statements or practice guidelines.

## Efficacy claims

An efficacy claim reports what one study or review measured. It is not a recommendation.

- Name the population, the outcome and the comparison in the statement. If there was no control group, say so in `limits`.
- Keep outcomes separate. A one-year growth rate is not adult height.
- Give the difference and its confidence interval when the source reports them. A trial against another growth hormone product does not measure benefit over no treatment.
- Leave out dose amounts. Dosing is out of scope.
- A result taken from a label is `reference`. A result taken from a study report is `clinical`, even when a label also gives it.
- Do not cite a retracted paper.

The childhood claims cover height in growth hormone deficiency, Turner syndrome, idiopathic short stature, Prader-Willi syndrome and children born small for gestational age. The adult claims cover body composition, strength, quality of life, bone and heart measures in growth hormone deficiency, and studies in healthy adults. Say which group a result comes from: findings in deficient adults may not apply to healthy ones. Other uses, such as Noonan syndrome and chronic kidney disease, are not covered yet.

## Safety claims

- Say whether a finding is an observed association, a reported case or a label warning. None of these alone proves cause.
- Report raised and unraised risks from the same study. Do not cite only one side.
- Give the ratio and its confidence interval when the source reports them.
- Record in `limits` when a manufacturer ran or funded a safety registry.
- Label warnings are `reference`. When the label gives no rate, say so.

The claims cover growth hormone treatment in childhood and in adults.

## Sexual health sources

Claims with `topic: "sexual_health"` support `/sexual-health` and its atlas. European Association of Urology guidelines are treated as `clinical`, like the guidelines above. Cell-signaling and blood-flow mechanisms summarized from reviews are treated as `preclinical`. When only an abstract was read, the `limits` field says so.

These pages render statements from `data/claims.json`. Text written directly in a page is limited to navigation, plain-language definitions, conclusions drawn from the claims beside it, and advice to seek care.

## Trial sources

ClinicalTrials.gov records are treated as `reference`. A registry status, enrollment count, stop reason, or results-posted flag is not a finding about efficacy or safety. `data/trials.json` holds the trial identity. Claims with `topic: "trials"` hold the sourced assertions and may link to a trial with `trial_id`.

## Residue numbering

Positions follow the 217-residue UniProt precursor unless marked "mature". Subtract 26 to convert to mature numbering.
