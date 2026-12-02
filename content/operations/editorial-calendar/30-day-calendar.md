# FinFlow Track: 30-Day SEO Content Calendar

**Window:** December 3, 2026 – January 1, 2027 (30 days)  
**Timezone:** Africa/Kigali  
**Scheduled release time:** 05:00 Kigali (03:00 UTC)  
**Release cadence:** Six existing-URL updates, with daily research, writing, QA, review, or measurement tasks between releases.

## Editorial strategy

The Search Console evidence favors refreshing pages that already receive impressions rather than creating 30 new URLs. This calendar prioritizes:

1. **Free accounting software:** 1,084 impressions, 3 clicks, 0.277% CTR, average position 15.12.
2. **Business expense tracking:** 978 impressions, 0 clicks, average position 30.4.
3. **Overdue invoice follow-up:** rewrite the existing thin article at the same slug.
4. **Accounts receivable management:** clarify aging and collection actions rather than publish another generic invoicing article.
5. **Cash-flow forecasting:** improve the 13-week method and answer “how far ahead?” queries.
6. **Invoice payment terms:** strengthen definitions and examples on the existing URL.

GSC evidence window for the recorded page/query figures: **August 29–November 29, 2026**. These figures are a prioritization baseline, not a ranking forecast. Do not invent keyword volumes or promise a ranking/CTR outcome.

## Publication schedule

| Kigali date and time | Action | Existing URL |
|---|---|---|
| Dec 9, 2026 · 05:00 | Refresh free-accounting comparison | [/blog/free-accounting-software-for-small-business](https://www.finflowtrack.com/blog/free-accounting-software-for-small-business) |
| Dec 14, 2026 · 05:00 | Refresh expense-tracking guide | [/blog/how-to-keep-track-of-business-expenses](https://www.finflowtrack.com/blog/how-to-keep-track-of-business-expenses) |
| Dec 19, 2026 · 05:00 | Rewrite overdue-invoice follow-up guide on the same URL | [/blog/reducing-late-invoice-payments](https://www.finflowtrack.com/blog/reducing-late-invoice-payments) |
| Dec 24, 2026 · 05:00 | Refresh accounts-receivable management | [/blog/accounts-receivable-management](https://www.finflowtrack.com/blog/accounts-receivable-management) |
| Dec 29, 2026 · 05:00 | Refresh 13-week cash-flow forecasting guide | [/blog/cash-flow-forecasting-small-business](https://www.finflowtrack.com/blog/cash-flow-forecasting-small-business) |
| Jan 1, 2027 · 05:00 | Refresh invoice payment terms | [/blog/invoice-payment-terms](https://www.finflowtrack.com/blog/invoice-payment-terms) |

## Daily execution calendar

| Date | Work | Required output |
|---|---|---|
| Thu Dec 3 | Capture GSC baseline; verify target URLs, canonicals, titles, and content inventory. | Baseline snapshot and confirmed target list. |
| Fri Dec 4 | Brief free-accounting comparison: free vs. trial, invoice/expense/report capabilities, country availability, plan limits. | Evidence-backed brief; competitor claims checked against current official pages. |
| Sat Dec 5 | Revise the free-accounting comparison and add a useful comparison table. | Draft on the existing URL. |
| Sun Dec 6 | Answer leading GSC questions near the top; add original visual/table and internal links. | Complete revised article. |
| Mon Dec 7 | Fact-check current vendor details, product claims, links, metadata, and build validity. | QA-ready revision. |
| Tue Dec 8 | Human review and exact-revision approval for Dec 9. Do not approve later articles early. | Hash-bound approval. |
| Wed Dec 9 | **PUBLISH** free-accounting update at 05:00 Kigali. | Vercel deployment, public URL, canonical, and sitemap verified. |
| Thu Dec 10 | Verify publication and decide whether indexing inspection/request is appropriate. | Verification log and preserved baseline. |
| Fri Dec 11 | Brief expense guide around capture, categorization, evidence, and weekly review. | GSC-aligned outline. |
| Sat Dec 12 | Revise the expense article for the core how-to queries; exclude bank-account comparison intent. | Draft on the existing URL. |
| Sun Dec 13 | Add an expense-log example, receipt workflow, checklist, FAQs, and links. | Complete revised article. |
| Mon Dec 14 | **PUBLISH** expense-tracking update at 05:00 Kigali. | Production URL, canonical, sitemap, and deployment verified. |
| Tue Dec 15 | Check deployment and compare query mix with baseline. | Verification and intent observations. |
| Wed Dec 16 | Rewrite the thin late-invoice article on its existing URL. | Full draft with reminder timing and professional templates. |
| Thu Dec 17 | Add templates by invoice stage; avoid unsupported legal claims. | Reusable email templates, fact-checked. |
| Fri Dec 18 | Complete source, tone, link, and slug QA; approve exact revision for Dec 19. | Hash-bound approval. |
| Sat Dec 19 | **PUBLISH** overdue-invoice rewrite at 05:00 Kigali. | Production URL, canonical, sitemap, and deployment verified. |
| Sun Dec 20 | Verify and strengthen contextual links from invoice terms and receivables guides. | Internal-link and deployment note. |
| Mon Dec 21 | Brief receivables content around amount owed, age, and next collection action. | Aging-focused outline. |
| Tue Dec 22 | Add illustrative aging buckets: current, 1–30, 31–60, 61–90, and 90+ days. | Worked table with checked arithmetic. |
| Wed Dec 23 | Verify aging logic, receivables/payables distinction, FAQs, and links. | QA-complete, approved revision. |
| Thu Dec 24 | **PUBLISH** receivables update at 05:00 Kigali. | Production URL, canonical, sitemap, and deployment verified. |
| Fri Dec 25 | Brief cash-flow guide around the 13-week forecast and forecast horizon. | Forecast-focused outline; examples labeled illustrative. |
| Sat Dec 26 | Add a weekly cash-in/cash-out example and variance-review method. | Revised draft on existing URL. |
| Sun Dec 27 | Add setup checklist, concise answers, internal links, and original visual/table. | Complete article. |
| Mon Dec 28 | Verify calculations, sources, links, metadata, and build; approve exact revision. | Hash-bound approval. |
| Tue Dec 29 | **PUBLISH** cash-flow update at 05:00 Kigali. | Production URL, canonical, sitemap, and deployment verified. |
| Wed Dec 30 | Revise invoice-terms guide with plain-language Net 15/30/60 examples. | Draft on existing URL. |
| Thu Dec 31 | Validate definitions, date examples, links, and metadata; approve exact revision. | Hash-bound approval for Jan 1. |
| Fri Jan 1 | **PUBLISH** invoice-terms update at 05:00 Kigali; record 30-day baseline and next-cycle recommendations. | Production verification and directional early-performance report. |

## Automated release rules

- The repository publisher workflow checks this machine-readable calendar and runs only on the six release dates.
- The release time is a GitHub Actions target, not a delivery SLA; GitHub may delay scheduled events.
- The publisher can release only the exact article revision that has passed the existing authenticated editorial approval and active-author checks.
- The scheduled publisher checks that the claimed slug matches the calendar's slug for that date. A mismatch results in no publication.
- Keep only the next scheduled item approved in the queue. Approve each item after its full review, not weeks in advance.
- The workflow remains gated by the repository variable `ARTICLE_PUBLISHING_ENABLED=true` and production GitHub OIDC identity verification.
- The production Supabase Edge Function must be redeployed with scheduled-event authorization before scheduled runs can publish. A repository merge alone does not deploy that function or change repository variables.
- If the exact article is not approved or the release checks fail, nothing is published. Do not bypass the approval gate to meet a date.

## Editorial and measurement standards

- Preserve existing slugs and canonical URLs for refreshes.
- Recheck competitor pricing, country availability, and product capabilities against current official sources immediately before approval.
- Never claim unsupported FinFlow functionality. Use the verified capability guardrails in `content/operations/research/verified-product-capabilities.json`.
- Use original tables, examples, or diagrams that help readers complete the task; do not add decorative stock images.
- Add internal links only when contextually useful; use one clear, relevant product CTA.
- Update `updatedAt` only after substantive changes. Do not add new URLs for topics already covered.
- Track GSC impressions, clicks, CTR, and average position by page/query before and after release. Treat the first 30 days as an observation window, not proof of causation.
