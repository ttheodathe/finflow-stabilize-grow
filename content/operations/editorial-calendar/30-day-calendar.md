# FinFlow Track: 30-Day SEO Content Calendar

**Window:** December 3, 2026 – January 1, 2027 (30 days)

**Timezone:** Africa/Kigali

**Scheduled release time:** 05:00 Kigali (03:00 UTC)

**Release cadence:** Six existing-URL updates, supported by daily research, writing, QA, review,
and measurement tasks.

## Editorial strategy

Refresh pages that already receive Search Console impressions before creating new URLs.
The evidence favors these six existing-page opportunities:

1. **Free accounting software:** 1,084 impressions, 3 clicks, 0.277% CTR, average position 15.12.
2. **Business expense tracking:** 978 impressions, 0 clicks, average position 30.4.
3. **Overdue invoice follow-up:** rewrite the existing thin article at the same URL.
4. **Accounts receivable:** clarify aging and collection actions instead of another generic invoice page.
5. **Cash-flow forecasting:** strengthen the 13-week method and answer forecast-horizon questions.
6. **Invoice payment terms:** improve definitions and practical examples on the existing URL.

The GSC evidence window is August 29–November 29, 2026. These figures prioritize work; they do
not guarantee rankings or a particular CTR. Do not invent search volumes.

## Publication schedule

### December 9, 2026 — Free accounting software

Refresh the existing comparison page:

[Free Accounting Software for Small Business](https://www.finflowtrack.com/blog/free-accounting-software-for-small-business)

The page has 1,084 impressions, 3 clicks, 0.277% CTR, and average position 15.12. Focus on the
difference between genuinely free plans and trials, invoice and expense features, reporting,
country availability, and plan limits.

### December 14, 2026 — Business expense tracking

Refresh the existing guide:

[How to Track Business Expenses](https://www.finflowtrack.com/blog/how-to-keep-track-of-business-expenses)

The page has 978 impressions and no clicks, with average position 30.4. Prioritize transaction
capture, categorization, receipts, and a weekly review. Exclude business-bank-account comparison
intent because it does not match this page's software and bookkeeping purpose.

### December 19, 2026 — Overdue invoice follow-up

Rewrite the existing thin guide without changing its URL:

[How to Follow Up on Late Invoice Payments](https://www.finflowtrack.com/blog/reducing-late-invoice-payments)

Build a practical guide around reminder timing and professional email templates. Do not create a
competing late-payment URL or make unsupported legal claims.

### December 24, 2026 — Accounts receivable management

Refresh the existing guide:

[Accounts Receivable Management](https://www.finflowtrack.com/blog/accounts-receivable-management)

Add a clearly labeled aging example, collection priorities, and a repeatable weekly review. Keep
this page distinct from the invoice payment terms guide.

### December 29, 2026 — Cash-flow forecasting

Refresh the existing 13-week guide:

[Cash Flow Forecasting for Small Business](https://www.finflowtrack.com/blog/cash-flow-forecasting-small-business)

Strengthen the worked 13-week example and answer how far ahead a small business should forecast.
Label all illustrative numbers and assumptions.

### January 1, 2027 — Invoice payment terms

Refresh the existing guide:

[Invoice Payment Terms](https://www.finflowtrack.com/blog/invoice-payment-terms)

Clarify common terms, due-date examples, and how to choose understandable terms. Do not create
separate near-duplicate Net 15, Net 30, or Net 60 articles.

## Daily execution calendar

### December 3–9: Free accounting software

- **Dec 3:** Capture GSC baseline; confirm target URL, canonical, title, and existing article inventory.
- **Dec 4:** Brief free-plan versus trial intent, invoice and expense features, reports, and plan limits.
- **Dec 5:** Revise the comparison and add a useful, evidence-backed feature table.
- **Dec 6:** Answer leading GSC questions near the top; add an original visual and relevant internal links.
- **Dec 7:** Verify competitor details, FinFlow capabilities, sources, links, metadata, and build validity.
- **Dec 8:** Complete human review and approve only the exact revision scheduled for December 9.
- **Dec 9:** Publish the approved refresh at 05:00 Kigali; verify Vercel, URL, canonical, and sitemap.

### December 10–15: Expense tracking

- **Dec 10:** Verify the released page and preserve the pre-update GSC baseline.
- **Dec 11:** Brief a workflow covering transaction capture, categorization, receipts, and weekly review.
- **Dec 12:** Revise the page for core how-to queries; exclude bank-account comparison intent.
- **Dec 13:** Add an expense-log example, receipt workflow, checklist, FAQs, and internal links.
- **Dec 14:** Publish the approved refresh at 05:00 Kigali and verify the deployment and public URL.
- **Dec 15:** Compare the query mix with the baseline and record intent observations.

### December 16–20: Overdue invoice follow-up

- **Dec 16:** Rewrite the existing thin article around reminder timing and professional messages.
- **Dec 17:** Add templates for pre-due, due-date, 1–7 day, 8–30 day, and older overdue stages.
- **Dec 18:** Check sources, tone, links, slug, and exact-revision approval.
- **Dec 19:** Publish the approved rewrite at 05:00 Kigali and verify deployment and canonical.
- **Dec 20:** Add or confirm contextual links from the invoice terms and receivables guides.

### December 21–24: Accounts receivable

- **Dec 21:** Brief the page around what is owed, how long it is outstanding, and the next action.
- **Dec 22:** Add an illustrative aging table with current, 1–30, 31–60, 61–90, and 90+ day buckets.
- **Dec 23:** Verify the example arithmetic, receivables/payables distinction, FAQs, and internal links.
- **Dec 24:** Publish the approved refresh at 05:00 Kigali and verify deployment, canonical, and sitemap.

### December 25–29: Cash-flow forecasting

- **Dec 25:** Brief the article around the 13-week forecast and choosing a useful forecast horizon.
- **Dec 26:** Add a weekly cash-in/cash-out example and a simple variance-review method.
- **Dec 27:** Add a setup checklist, concise query answers, internal links, and an original visual.
- **Dec 28:** Verify calculations, sources, links, metadata, and exact-revision approval.
- **Dec 29:** Publish the approved refresh at 05:00 Kigali and verify deployment and public URL.

### December 30–January 1: Invoice payment terms

- **Dec 30:** Revise the guide with plain-language Net 15, Net 30, and Net 60 examples.
- **Dec 31:** Verify definitions, date examples, links, metadata, and exact-revision approval.
- **Jan 1:** Publish the approved refresh at 05:00 Kigali and record the 30-day execution baseline.

## Automated release rules

- The publisher checks this machine-readable calendar and runs only on the six listed dates.
- GitHub Actions targets 03:00 UTC, equivalent to 05:00 in Kigali. Scheduled runs may be delayed.
- Only the exact article revision with authenticated editorial and active-author approval can publish.
- The publisher checks that the approved slug matches the exact slug scheduled for that date.
- Keep only the next scheduled article approved. Approve each revision after review, not weeks early.
- The workflow requires the `ARTICLE_PUBLISHING_ENABLED=true` repository variable and production OIDC.
- The production Supabase Edge Function must be redeployed with scheduled-event authorization.
- If approval, build, deployment, or public URL checks fail, nothing is reported as published.

## Editorial and measurement standards

- Preserve existing slugs and canonical URLs for all six refreshes.
- Check competitor pricing, country availability, and product capabilities against official sources.
- Never claim unsupported FinFlow functionality; use the verified capability guardrails.
- Use original examples, tables, or diagrams that help readers complete the task.
- Add internal links only when they are contextually useful and include one clear product CTA.
- Update `updatedAt` only after substantive changes.
- Measure GSC impressions, clicks, CTR, and average position by page and query.
- Treat the first 30 days as an observation window, not proof that a specific revision caused a result.
