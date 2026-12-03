# FinFlow Track organic growth execution baseline

**Snapshot date:** December 3, 2026  
**Time zone:** Africa/Kigali  
**Owner:** Product / Growth  
**Status:** Baseline captured; execution remains governed by the repository's editorial approval and publishing policies.

## Executive readout

FinFlow Track has an indexable public website, a working Search Console connection, a healthy GA4 web stream, an existing editorial calendar, and an operational article-production/publishing workflow with human approval gates. The most valuable near-term work is to improve the conversion path from existing organic visibility rather than increase article volume indiscriminately.

This report records a read-only baseline and does not authorize publication or changes to analytics-property settings.

## Search Console baseline

Connected property: `sc-domain:finflowtrack.com`  
Report period: **November 3–30, 2026** (28 days, final data).

| Landing page                           | Clicks | Impressions |   CTR | Average position |
| -------------------------------------- | -----: | ----------: | ----: | ---------------: |
| Homepage                               |      4 |         256 | 1.56% |              5.4 |
| Free accounting software comparison    |      2 |         765 | 0.26% |             13.3 |
| How to record daily sales              |      3 |          61 | 4.92% |              6.7 |
| Accounts payable aging report          |      1 |         191 | 0.52% |             21.7 |
| How to keep track of business expenses |      0 |         148 |    0% |             18.9 |
| Invoice payment terms                  |      0 |         469 |    0% |             37.8 |
| Cash flow forecasting                  |      0 |         108 |    0% |             14.2 |
| Break-even analysis                    |      0 |         138 |    0% |             16.6 |
| Profit and loss statement              |      0 |         119 |    0% |              9.0 |

The free-accounting comparison is the clearest current SEO opportunity: 765 impressions but only two clicks. The daily-sales page has much lower reach but a stronger observed CTR and average position. The expense page is visible but needs closer intent alignment. Do not interpret Search Console average position as a fixed rank, and do not treat impressions as market search volume.

### Search-query evidence for the free-accounting page

Observed query examples include:

- "free business accounting apps worth considering" — 47 impressions, average position 9.7.
- "is it free bookkeeping platforms with reporting features?" — 24 impressions, average position 9.1.
- "what should a small business know about small business software free trials?" — 19 impressions, average position 10.7.
- "which free accounting programs can track invoices?" — 16 impressions, average position 10.9.
- "free accounting solutions for a growing small business" — 10 impressions, average position 7.8.
- "best free accounting software for a small company" — 7 impressions, average position 8.9.

These are Search Console query observations for the existing URL, not keyword-volume estimates. Prioritize clarity around genuine ongoing plans, trial versus free-plan distinctions, invoice and expense workflows, reports, regional terms, and usage limits.

## GA4 acquisition and engagement baseline

Connected GA4 property: `Finflow Track`  
Web stream: `G-XKQYZKSJ08`  
Property time zone: `Africa/Kigali`  
Report period: **November 2–29, 2026** (28 complete property days).

| Metric           | Current 28 days | Previous 28 days |                  Change |
| ---------------- | --------------: | ---------------: | ----------------------: |
| Organic sessions |              33 |               47 |                  -29.8% |
| Active users     |              15 |               16 |                   -6.3% |
| Engaged sessions |              15 |               27 |                  -44.4% |
| Engagement rate  |           45.5% |            57.4% | -12.0 percentage points |

The measurement-health check found one web stream, enhanced measurement enabled, three configured key events, and no configuration issues. The three current key events are `qualify_lead`, `close_convert_lead`, and `purchase`. The property returned **zero organic key events** in this period.

Important interpretation: zero organic key events does **not** prove that there were no free signups or first-value actions. The application emits `sign_up` for verified email/Google account creation and `first_value_action_completed` after a company's first persisted invoice or expense. These are currently supporting events, not configured key events in GA4. The account-level event configuration therefore needs an authorized GA4 administrator to mark the acquisition/activation milestones as key events if those are the agreed business KPIs. Keep paid conversion events separate; do not classify every free signup as a paid lead.

The GA4 reporting integration available to this project is read-only for property configuration. No key-event setting was changed as part of this snapshot.

## Technical and indexation status

- Homepage URL Inspection: **PASS / submitted and indexed**; Google canonical matches the declared `https://www.finflowtrack.com/`; last reported crawl November 28, 2026.
- Free-accounting comparison URL Inspection: **PASS / submitted and indexed**; Google canonical matches the declared URL; last reported crawl September 23, 2026; URL appears in the sitemap.
- Expense-tracking guide URL Inspection: **PASS / submitted and indexed**; last reported crawl August 26, 2026.
- Authentication route: source code currently declares `noindex, follow`. The URL Inspection result is older (October 31) and should not be treated as proof that Google's latest index has reflected the current directive.
- The canonical host in application source and sitemap is `www.finflowtrack.com`; the root host is redirected to the www host.
- The December 2 crawl completed its 50-page allowance. It reported four long titles, two long meta descriptions, one slow-response warning, and a page-limit warning.
- The detailed page record for `/compare/finflow-track-vs-wave` showed a 200 response and 44 ms response time, so the crawl's slow-response warning was not reproduced by the page-level detail. Re-test before changing this route.
- The December 3 Lighthouse attempt crawled 50 pages but all 20 Lighthouse checks failed with an insufficient-credits response. No valid Lighthouse scores or Core Web Vitals values were obtained. Do not report a performance score from this run.

## Production and repository status

- Repository: `ttheodathe/finflow-stabilize-grow`.
- Latest main commit inspected: `5f2e310244c5ebf9a0850bff070a84915014a032`, merging PR #187.
- The main-branch CI run for that commit completed successfully.
- Vercel's latest production deployment for that commit was reported **READY**.
- The merged mobile-compatibility work reduces initial page work and addresses mobile navigation/viewport usability. Re-measure real-user data after deployment rather than assuming a particular score improvement.
- The repository already has a December 3–January 1 calendar with six existing-URL refreshes and a strict editorial approval gate. Keep this schedule; do not create duplicate URLs to increase output.

## Prioritized execution

### P0 — Conversion measurement (owner: Analytics administrator + Product)

1. Confirm `sign_up` and `first_value_action_completed` are received in GA4 Realtime/DebugView after normal, consented user flows.
2. If these are approved business outcomes, mark them as key events in GA4 Admin.
3. Keep `qualify_lead`, `close_convert_lead`, and `purchase` as distinct paid-funnel outcomes.
4. Never send email addresses, names, company names, account identifiers, customer identifiers, or financial-record details in analytics payloads.
5. Record the first-value activation definition consistently: onboarding completion plus a persisted qualifying invoice or expense. Use product database facts for activation analysis rather than treating page views as activation.

### P1 — Existing high-impression page improvements (owner: Editorial + SEO)

1. Prepare the December 9 refresh of `/blog/free-accounting-software-for-small-business` using the research brief in the same article-production directory.
2. Recheck competitor pricing/limits immediately before publication, because the current page's comparison evidence was last dated November 24.
3. Preserve URL and canonical; keep the article neutral and region-specific where plan rules differ.
4. After release, inspect Google indexing and compare query/page CTR over 14- and 28-day windows.

### P1 — Expense guide intent alignment (owner: Editorial + Product)

1. Follow the existing December 14 calendar item for `/blog/how-to-keep-track-of-business-expenses`.
2. Focus on record capture, categorization, receipts, and weekly review.
3. Do not reposition the article as a business-bank-account or automatic-bank-feed comparison. Those are different intents and the product does not claim live bank feeds.

### P2 — Technical quality (owner: Engineering)

1. Verify the four title and two description warnings against rendered production metadata; only change snippets that are truly overlong or misleading.
2. Retest the Wave comparison response warning using a second crawl before altering the page.
3. Re-run Lighthouse when a valid credit-backed run is available; capture mobile and desktop separately and use real-user CrUX/field data where available.
4. Confirm the auth route's current `noindex, follow` directive is reflected after Google recrawls it.
5. Keep one canonical hostname, sitemap lastmod accuracy, responsive tables, descriptive image alt text, keyboard access, and readable contrast.

### P2 — Ethical distribution (owner: Growth)

1. Use the existing partner application/referral pathway for real accounting educators, bookkeepers, consultants, and relevant business communities.
2. Offer a useful co-created resource or product walkthrough; do not buy links, exchange keyword-stuffed guest posts, or mass-send unsolicited pitches.
3. Disclose affiliate/referral relationships clearly and ask partners to make independent editorial choices.
4. Share article extracts on owned social channels and in communities only where self-promotion is permitted and the content answers an existing question.
5. Track referring domains and qualified referral signups, not raw link counts.

## Weekly operating dashboard

Review every Monday for the prior 28 complete days:

- Search Console: clicks, impressions, CTR, average position by page/query, index coverage, and changes in query intent.
- GA4: organic sessions, engaged sessions, signups, onboarding completion, first-value actions, paid qualified leads, purchases, and landing-page paths.
- Product: first invoice/expense, repeat activity, and seven-/30-day return usage; aggregate only and avoid exposing customer transaction data.
- Content: article revisions approved/published, source freshness, internal links, page indexing, and query overlap.
- Technical: successful deployment, crawl issues, mobile rendering, accessibility checks, and real-user performance.

Change one major page element at a time where practical. Use 14-day checks for early technical/indexing signals and 28-day comparisons for SEO decisions. Avoid drawing conclusions from very small sample sizes.

## Scope limitation — Engagent Rising

This connected workspace currently exposes only the FinFlow Track GitHub repository and one OpenSEO project for `finflowtrack.com`. No Engagent Rising repository or Search Console/GA4 property was returned. Search results for similarly named businesses are ambiguous and must not be assumed to be the same brand. No changes or performance claims have been made for Engagent Rising; its actual domain and repository must be connected before a truthful site-specific execution baseline can be recorded.
