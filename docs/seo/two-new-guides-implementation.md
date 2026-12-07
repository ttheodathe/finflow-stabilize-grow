# FinFlow Track: Sales Book and Cash Flow Forecast Guides

## Scope

This content package introduces two evergreen educational resources for small-business owners, with secondary value for bookkeepers and financial professionals.

- Sales book format guide: `/blog/sales-book-format`
- Cash flow forecast template guide: `/blog/cash-flow-forecast-template`
- Suggested resource index: `/tools`

The complete PDF guides and editable Excel workbooks were generated as companion deliverables in the working session. The repository change in this branch records the publication specification and SEO implementation requirements; it does not yet add the binary PDF/XLSX files or alter application routes.

## Guide 1: Sales Book Format for Small Businesses

**SEO title:** Sales Book Format for Small Businesses (Free Excel Template)

**Meta description:** Learn how to set up a sales book, record cash and credit sales, track payments, and download a practical Excel sales ledger template for your small business.

**H1:** Sales Book Format for Small Businesses: A Practical Guide and Free Template

**Primary keyword:** sales book format

**Supporting keywords:** sales book format in Excel; daily sales record book; sales ledger template; small business sales tracking; sales register format.

### Content outline

1. What a sales book is and how it fits into bookkeeping.
2. Essential fields: date, invoice/receipt number, customer, description, payment method, sale amount, amount paid, balance due, due date, status and notes.
3. Daily recording routine for cash and credit sales.
4. Partial payments and maintaining a traceable payment history.
5. Worked example distinguishing sales from cash collected.
6. Daily, weekly and monthly review practices.
7. Common recordkeeping, currency and privacy mistakes.
8. Instructions for using the editable sales register.
9. When to move from spreadsheets to accounting software.
10. FinFlow Track workflow: customers, invoices, payment recording and receivables.

### Homepage card

**Sales Book Template** — Organize daily sales, customer payments and outstanding balances with an editable sales book.

**Primary CTA:** Download the free sales book template.

**Secondary CTA:** Manage invoices and payments with FinFlow Track.

## Guide 2: Cash Flow Forecast Template for Small Businesses

**SEO title:** Cash Flow Forecast Template for Small Businesses (Free Excel)

**Meta description:** Build a practical cash flow forecast, estimate weekly receipts and payments, spot potential cash gaps, and download a free editable Excel forecasting template.

**H1:** Cash Flow Forecast Template for Small Businesses: A Practical Guide

**Primary keyword:** cash flow forecast template

**Supporting keywords:** cash flow forecast Excel template; small business cash flow spreadsheet; monthly cash flow forecast; 13-week cash flow forecast; cash flow planning.

### Content outline

1. What a cash flow forecast measures.
2. Cash flow versus accounting profit.
3. Why forecasting matters to small businesses.
4. Selecting weekly and monthly forecast periods.
5. Verifying the opening cash balance.
6. Estimating receipts using realistic collection dates.
7. Estimating operating, supplier, payroll, tax and debt payments.
8. Calculating net cash movement and closing cash.
9. Building base and cautious scenarios.
10. Updating the editable forecast workbook.
11. Using current invoices, expenses, payments and reports in FinFlow Track.

### Homepage card

**Cash Flow Forecast Template** — Plan expected income and expenses, monitor upcoming cash requirements and prepare for future commitments.

**Primary CTA:** Download the free cash flow forecast.

**Secondary CTA:** Track invoices, expenses and cash flow with FinFlow Track.

## Internal linking

Use contextual links, not repeated exact-match anchors.

- Sales book guide: invoice management workflow, customer management, invoicing, payment recording, receivables and financial reports.
- Cash flow guide: expense tracking, cash flow reporting, invoice/payment recording, receivables and financial reports.
- Both guides: Free Business Tools index and homepage.
- Relevant existing blog posts should link back using varied descriptive anchors such as “sales register template” and “cash flow planning worksheet”.

Verify production URLs before adding links. Do not create links to assumed routes.

## Structured data

- Add `Article` or `BlogPosting` JSON-LD to each published guide, with actual headline, description, image, author, publisher, publication/modification dates and canonical URL.
- Add `BreadcrumbList` matching visible breadcrumbs.
- Reuse the site's existing `Organization` and `WebSite` entities where present; avoid duplicate organization markup.
- Only mark up visible FAQs where current Google eligibility rules are met. Do not promise FAQ rich results.
- Do not represent free spreadsheet downloads as products or add fabricated ratings/reviews.
- Validate schema and canonical URLs after deployment.

## UX and accessibility

- Add a “Free Business Tools” navigation item only when the landing page is ready.
- Make downloads available without mandatory signup.
- Explain file types and Google Sheets import steps.
- Place clear download links near the introduction, after the practical example and near the conclusion.
- Keep tables responsive and use semantic heading order.
- Ensure keyboard access, visible focus, descriptive link labels, adequate contrast and meaningful alt text.
- Do not communicate payment status by color alone.
- Protect customer data in shared workbooks; analytics must not receive financial or personal customer details.

## Localization

Publish the first version in US English. Keep one currency per workbook/register unless conversion rules are documented. Localize examples and template labels together for USD, GBP, EUR and RWF. Have jurisdiction-specific invoicing, tax and record-retention guidance reviewed by a qualified local professional.

## Analytics

Recommended events:

- `template_download` with `template_name` and `file_type`
- `guide_cta_click`
- `signup_start`
- `signup_complete`
- meaningful accounting activation event

Do not send customer names, invoice values or other sensitive financial data to analytics.

Measure organic impressions, clicks, CTR and average position in Search Console; engaged sessions, scroll depth, downloads and signup/activation funnel in GA4. Review at 14, 28 and 56 days.

## Publishing QA

- Verify both route paths and canonical URLs.
- Confirm indexability, sitemap inclusion and robots directives.
- Confirm one descriptive H1 and logical H2/H3 hierarchy.
- Validate Article and BreadcrumbList schema.
- Test all download links and spreadsheet formulas in Excel and Google Sheets.
- Confirm sample data is illustrative and replaceable.
- Verify all internal feature URLs exist.
- Capture GSC and GA4 baselines before release.

## Companion deliverables

The working session produced these files:

- `finflowtrack-sales-book-guide.pdf`
- `finflowtrack-sales-book-template.xlsx`
- `finflowtrack-cash-flow-forecast-guide.pdf`
- `finflowtrack-cash-flow-forecast-template.xlsx`

These binary files still need to be added to the repository's public download directory before website download links can be enabled. The current commit does not claim they are deployed.
