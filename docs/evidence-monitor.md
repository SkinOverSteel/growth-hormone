# Reviewing scientific evidence

The monitor checks links and records for changes. An HTTP success establishes reachability only. It cannot certify that a source still supports a claim.

## Local review

Use the project’s supported Node version with dependencies installed via `npm ci`.

- `npm run evidence` builds the current site and writes `.editorial/queue.json` with the UTC scan time, totals and prioritized findings.
- `npm run evidence -- --offline` builds and checks recorded review dates only. It writes `.editorial/dates.json` and preserves the live queue and baseline.
- `node --experimental-strip-types scripts/evidence.ts --aggregate` checks an existing build and prints counts only. It does not write a queue.

Keep the local directory private. It is ignored by Git and outside both `public` and `dist`. Never upload the queue as a workflow artifact. Each live scan replaces the previous queue. Review notes persist in a separate local journal.

The inventory combines source records, archive documents and external HTTP links in rendered HTML anchors. It strips fragments, keeps query parameters and checks a shared destination once. Queue entries list the affected claims, products, trials, archive notes and referring routes. Links found only in HTML have no editorial access date. The monitor does not check fragment targets, script-generated URLs, images or documents inside a PDF.

## Reading the queue

| Reason | Review |
| --- | --- |
| missing | The destination returned 404 or 410 twice. Open the publisher record and verify its identity before changing a citation. |
| trial-status, trial-results, registry-updated | Compare the NCT record with the local study, its claims and the source access date. A newer registry date may reflect administrative changes. |
| registry-* | The registry API record needs verification, independent of the HTML link. Check the identifier before trusting the record. |
| revision-signal | A changed publisher validator repeated on a second successful read, or registry metadata changed. Compare the record with the claim. |
| unstable-validator | Two consecutive reads returned different validators. Inspect the document before treating this as a revision. |
| revision-unconfirmed | The follow-up request failed or omitted its validator. The baseline is preserved for another attempt. |
| review-due, invalid-date | A source reached 365 days since access or has an invalid or future date. Review it against the underlying claims. |
| restricted, transient | A service challenged the request, rate limited it, timed out or returned a server error. Retry later or use an ordinary browser. |
| deferred | The host requested a pause, repeated network failures interrupted the scan, or the 18-minute request budget expired. Recheck later. |
| manual, unexpected | Review a host outside the HTTPS allowlist, a redirect problem, an empty response or a content mismatch such as HTML in place of a PDF. |

### Publication cross-checks

When a direct PubMed article URL returns HTTP 203 or 403, the monitor looks up its numeric PMID in Europe PMC. It sends batches of up to 25 public identifiers. Search URLs and unrelated destinations are excluded. A match requires a MED record with matching id and PMID fields and a nonempty title. The local queue includes the matched title and an alternate record link under `check.publication`. Compare the title with the intended reference before relying on the link.

`publicationIdsEligible` counts unique eligible identifiers. `publicationLinksMatched` counts original URLs with a corroborated publication. An alternate record does not certify the original page, verify a scientific assertion or clear the review flag. A failed lookup leaves the original finding intact.

The registryVerified count refers to API records with matching identifiers and readable fields. The reachable count covers the original page URLs separately. Rows can carry several reasons. The count of distinct URLs requiring review can be lower than the sum of reason counts. A missing page is a review candidate, never an automatic deletion. Review the source and affected statements together. Only an editor should update `accessed`, claim limits or trial data. Run `npm run validate` and the relevant tests after editing.

## Revision history and privacy

The first successful observation seeds `.editorial/validators.json`. Subsequent runs compare Last-Modified or ETag when present. For ClinicalTrials.gov, the monitor also checks the study identifier against the v2 API and tracks last update, overall status and results availability. Validator changes may reflect infrastructure rather than scientific revisions. Without a validator, only reachability and date checks apply.

The baseline contains digests of URLs, review metadata and revision markers. It excludes response bodies, status reasons and affected records. A revision signal persists until the recorded review date changes. For a rendered-only link, remove its individual baseline entry after review using the SHA-256 digest of its fragment-free URL as the key. Avoid deleting the whole baseline because that discards other outstanding comparisons.

## Automated operation

The Evidence monitor workflow runs on Mondays at 09:23 UTC and supports manual dispatch. It uses read-only repository permissions and a separate public cache for validator digests. No queue, response bodies or source-level findings are published. Cache expiry can cause a fresh baseline. A local run has its own baseline and can see different responses from the hosted runner. Keep a persistent local checkout for private comparisons.

The workflow is independent of PR builds and deployments. Source findings are advisory. A failed build, invalid inventory or complete loss of reachability fails the run. The monitor uses up to six workers, spaces requests by host, restricts redirect destinations and pauses a host after rate limiting. It never sends site credentials or modifies published pages.

## Private dashboard

After a local live scan, open `.editorial/dashboard.html` directly in a browser. The file is self-contained. Opening it makes no publisher requests. Follow source links manually to investigate. Search by URL, page, claim or source ID, then narrow by reason and history. Expand a result to compare its flagged dates, HTTP statuses and short validator fingerprints.

The first scan sets the comparison baseline. New and continuing findings compare URLs against the preceding local live queue, even when the reason changed. A URL can disappear because the inventory changed. Confirm the source before closing a review. A scan with zero reachable pages still records a warning and exits unsuccessfully.

`.editorial/history.json` keeps the latest 52 local live scans by UTC timestamp, including totals and flagged URLs with reasons, statuses and hashed markers. It contains no response bodies. Offline date checks and aggregate runs leave both files alone. Past public workflow counts cannot reconstruct private history. Keep this directory private and outside any published build or shared artifact.

## Recording editorial decisions

1. Open a finding in the private dashboard. Copy its command, for example `npm run review -- acknowledge ID`, using the displayed ID for this scan.
2. Use `acknowledge` to track ongoing work, `resolve` to record a completed review or `reopen` to return a finding to Open.
3. Enter a single line of 1–2000 characters at the prompt. Refresh the dashboard to see the note and filter by review state. Finish one operation before starting another scan or review.

IDs expire on the next live scan. The command works offline and appends to `.editorial/reviews.jsonl`. This private plaintext journal persists beyond the 52-scan window. Keep sensitive personal information out of notes. Each current finding shows prior notes for its URL. Decisions never update public sources, change access dates or suppress automated checks.

An acknowledgment carries forward only while consecutive retained scans show the same reasons, HTTP status and validator marker. A difference shows as Changed. When the acknowledging scan ages out, check the finding again. A URL flagged again after resolution or returning after a gap appears as Recurring. These labels apply to the URL and do not imply a particular claim is wrong.
