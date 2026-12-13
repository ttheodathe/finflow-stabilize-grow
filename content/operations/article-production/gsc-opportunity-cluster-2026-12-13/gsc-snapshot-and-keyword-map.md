# GSC snapshot and keyword map

**Snapshot period:** 2026-11-14 to 2026-12-11  
**Property:** `finflowtrack.com`  
**Source:** Search Console table supplied on 2026-12-13  
**Important limitation:** The supplied view shows query totals only. It does not include landing-page rows, average position, device, country, or query-level daily trends. Proposed URL assignments below are editorial hypotheses until the Search Console query × page report is checked.

## Observed query data

| Query | Clicks | Impressions | Editorial interpretation |
|---|---:|---:|---|
| finflow login | 3 | 41 | Navigational; exclude from article targeting |
| finflow | 2 | 138 | Branded/navigational ambiguity; do not target with generic informational content |
| sales day book format | 1 | 18 | Existing sales-book guide has early traction |
| daily sales record book format | 1 | 10 | Same sales-record format cluster |
| sales register book format | 1 | 5 | Closely related sales-record intent |
| small business daily sales record book format | 0 | 3 | Long-tail variant of the sales-book cluster |
| cash flow management for small business | 0 | 172 | High-priority informational query |
| small business cash flow management | 0 | 114 | Same core intent; combine with the query above |
| cash flow forecast template | 0 | 72 | Template-seeking intent; verify which existing URL receives impressions |
| manage business expenses online | 0 | 54 | Online workflow/tool-evaluation intent |

The two cash-flow-management phrases total **286 impressions**. The four sales-book phrases total **36 impressions**. The forecast-template and online-expense queries show 72 and 54 impressions respectively. These are query impression totals, not unique people or search volume.

## Priority and destination hypotheses

| Priority | Query cluster | Proposed destination | Action |
|---|---|---|---|
| P1 | cash flow management for small business; small business cash flow management | `/blog/small-business-cash-flow-management` | Retain URL; validate exact page impressions and strengthen query coverage naturally |
| P2 | manage business expenses online | `/blog/how-to-keep-track-of-business-expenses` | Refresh existing guide; add a practical online-system workflow and clearer software evaluation |
| P3 | cash flow forecast template | Determine from GSC query × page export | Resolve overlapping forecast URLs before editing metadata |
| P4 | sales day book format; daily sales record book format; sales register book format | Existing sales-book/daily-sales guides | Strengthen the best-matching existing page and supporting links; do not create a near-duplicate |

## Repository content overlap found

### Cash flow management and forecasting

The repository contains these related live articles:

- `content/blog/small-business-cash-flow-management.md`
- `content/blog/cash-flow-forecast-template.md`
- `content/blog/13-week-cash-flow-forecast-template.md`
- `content/blog/cash-flow-forecasting-small-business.md`
- `content/blog/managing-business-cash-flow.md`
- `content/blog/understanding-cash-flow-basics.md`

The first page is the best apparent fit for the cash-flow-management queries. The 13-week page has a concrete template/download role. The remaining forecasting pages need a query-to-page and content-role audit before any consolidation or redirect is proposed.

### Expense management

The repository contains:

- `content/blog/how-to-keep-track-of-business-expenses.md`
- `content/blog/weekly-expense-tracking-for-freelancers.md`
- `content/blog/how-to-keep-track-of-business-expenses.md` (existing broad small-business guide)
- A prepared but unpublished Rwanda-specific expense article under `content/operations/article-production/track-small-business-expenses-rwanda/`

The broad expense guide already covers spreadsheets, software selection, reconciliation, categories, receipts, and FinFlow Track. A new generic expense article would be duplicative. Refresh the existing broad guide instead.

## Required GSC validation before production edits

Export or inspect the Search Console table with dimensions **Query + Page** for the same 28-day window, then record:

1. Which URL received impressions for each priority query.
2. Whether multiple URLs receive impressions for the same query.
3. Clicks, impressions, CTR, and average position for each query-page pair.
4. Country and device splits if they materially change the recommended wording or page experience.
5. Whether the query is already associated with a page that is not listed in the repository snapshot.

Do not treat impression counts as keyword search volume. Do not infer ranking position or CTR from the supplied query table.
