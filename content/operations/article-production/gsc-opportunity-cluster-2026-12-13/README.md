# GSC opportunity cluster — 2026-12-13

**Status:** Research and editorial proposals only  
**Source:** User-provided Google Search Console performance snapshot  
**Window:** 2026-11-14 through 2026-12-11 (28 days)  
**Repository:** `ttheodathe/finflow-stabilize-grow`  
**Production publishing:** Not authorized by this package

## Executive decision

Use the new GSC query evidence to improve existing pages rather than publish duplicate URLs.

1. **Cash flow management:** Retain and strengthen `/blog/small-business-cash-flow-management`. It already contains a weekly cash-check routine, practical steps, and a link to the 13-week template.
2. **Online expense management:** Refresh `/blog/how-to-keep-track-of-business-expenses` to better answer the online-management query. Do not create another general expense-tracking URL while this page and the freelancer/Rwanda expense resources exist.
3. **Cash flow forecast template:** Do not create another forecast article. The repository currently has three closely related URLs: `/blog/cash-flow-forecast-template`, `/blog/13-week-cash-flow-forecast-template`, and `/blog/cash-flow-forecasting-small-business`. First inspect GSC query-to-page data and assign each URL a distinct role before changing titles, redirects, or canonicals.
4. **Sales day book:** Preserve the existing sales-book guides and strengthen their links to daily sales recording and business bookkeeping resources.

## Why this is not a direct production content change

The repository's Stage 6 policy is dry-run, publishing is disabled, and human review is required for source accuracy, originality, search intent, product claims, internal links, schema, and rendering. This PR therefore adds an editorial implementation package under `content/operations/article-production/`; it does not change `content/blog/`, routes, sitemap, canonicals, schema, or publishing automation.

## Files in this package

- `gsc-snapshot-and-keyword-map.md` — query evidence, intent clusters, and page mapping decisions.
- `expense-management-online-refresh.md` — proposed refresh for the existing expense guide, including revised metadata and ready-to-review copy.
- `cash-flow-cluster-refresh.md` — cash-flow page roles, low-risk refresh recommendations, and cannibalization checks.
- `release-checklist.md` — editorial, technical, analytics, and release acceptance criteria.

## Non-goals

- No promise of rankings, traffic, CTR, signups, or revenue.
- No invented search volumes, average positions, competitor claims, customer stories, or statistics.
- No new cash-flow or generic expense URL in this change.
- No unsupported product capability claims.
- No automatic publishing or production deployment approval.
