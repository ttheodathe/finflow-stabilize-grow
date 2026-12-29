# Cash-flow query cluster: refresh and cannibalization plan

**Status:** Research proposal; no production copy changed  
**Primary observed queries:** `cash flow management for small business` (172 impressions) and `small business cash flow management` (114 impressions)  
**Combined:** 286 impressions in the supplied 28-day snapshot  
**Template query:** `cash flow forecast template` (72 impressions)

## 1. Management query destination

The current best-fit URL is:

`/blog/small-business-cash-flow-management`

The page already has a practical weekly cash check, a cash-flow checklist, seven steps, a rolling forecast explanation, and a contextual link to the 13-week template. It was updated on 2026-12-06. Avoid rewriting it from scratch or adding another article for the same intent.

### Low-risk editorial improvements to consider

- Ensure the phrase **small business cash flow management** appears naturally in the opening or an appropriate H2, without awkward repetition.
- Retain the concise quick answer and 20-minute weekly routine near the top.
- Keep the distinction between revenue, profit, cash flow, and available cash.
- Preserve the dated-receipts / due-payments emphasis.
- Keep the existing link to the 13-week forecast template visible near the first relevant mention.
- Add no unsupported numerical claims, industry benchmarks, or guarantees.
- Use the Search Console query × page report to confirm this URL is the page actually receiving the 172 and 114 impressions.

The existing page's current title, description, slug, and weekly cash-check content are already closely aligned with the search intent. A metadata rewrite is not justified solely by impression counts when average position and landing-page CTR are absent.

## 2. Forecast-template query: resolve URL overlap before editing

The repository currently contains at least three live pages with overlapping forecast intent:

| URL | Current apparent role |
|---|---|
| `/blog/cash-flow-forecast-template` | General cash-flow forecasting guide |
| `/blog/13-week-cash-flow-forecast-template` | 13-week template, worked example, spreadsheet download |
| `/blog/cash-flow-forecasting-small-business` | 13-week forecasting process and how-to guide |

The query `cash flow forecast template` has 72 impressions, but the supplied GSC screenshot does not show which page received them. Do not guess.

### Proposed role separation

- **Template/download intent:** Prefer the 13-week template URL as the principal destination if GSC confirms it is the best performer and its downloadable resource is maintained.
- **General forecasting education:** Keep one clear guide for forecasting concepts and method, with a distinct role from the downloadable template.
- **Cash-flow management:** Keep `/blog/small-business-cash-flow-management` focused on the ongoing weekly management routine, not a second full template tutorial.

The two non-template forecasting pages may be overlapping. Use query × page data, current backlinks, internal links, indexed status, and content differences before proposing consolidation, canonical changes, or redirects. Do not delete or redirect a URL based only on this snapshot.

## 3. Recommended internal-link architecture

- Management guide → 13-week template page, using anchor text such as “13-week cash flow forecast template”.
- 13-week template → management guide, using “small business cash flow management”.
- General forecasting guide → template page for the downloadable workbook.
- Expense guide → management guide where expense timing and cash planning are discussed.
- Sales-book guide → cash management guide only where daily sales records are connected to cash receipts.

Avoid forcing every page to link to every other page. Each link should help the reader take the next logical step.

## 4. Required query × page audit

For the 28-day window, export the following GSC dimensions and metrics:

- Query
- Page
- Clicks
- Impressions
- CTR
- Average position

Filter for:
- `cash flow management for small business`
- `small business cash flow management`
- `cash flow forecast template`
- Relevant close variants surfaced by the same report

Then record:
1. The top landing page for each query.
2. Whether multiple pages compete for the same query.
3. Whether a page has impressions but weak CTR relative to its position.
4. Whether a page is indexed and canonicalized to itself.
5. Which internal links point to each target.

Do not infer a ranking problem from impressions alone. If average position is poor, prioritize content usefulness and page intent; if position is competitive but CTR is weak, evaluate the snippet and SERP context.

## 5. Forecast resource requirements

The 13-week article already links to:

`/downloads/13-week-cash-flow-forecast-template.csv`

Before making the template CTA more prominent, verify:
- The file returns HTTP 200.
- The download contains the columns and formulas described by the page.
- The CSV opens cleanly in Excel and Google Sheets.
- Instructions explain that CSV does not preserve Excel formulas or workbook formatting if that is the actual file format.
- No claim says an .xlsx workbook exists unless an actual maintained .xlsx asset is present.
- The template is accessible on mobile and does not require a signup unless that is clearly disclosed.

Do not create a second template download until the current asset has been audited.
