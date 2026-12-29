# Editorial release checklist

This checklist is for the GSC opportunity package dated 2026-12-13. It does not authorize publication.

## Before editorial approval

- [ ] Export GSC query × page data for the exact 28-day window.
- [ ] Confirm the landing page receiving each priority query.
- [ ] Review page-level clicks, impressions, CTR, and average position.
- [ ] Check for cannibalization among the three forecast-related URLs.
- [ ] Review the existing expense article and confirm that the proposed online-workflow section adds material value.
- [ ] Verify all internal links and current pricing/product claims.
- [ ] Verify source authority and currentness for any new tax, legal, or financial statement.
- [ ] Confirm the article author and editorial owner.
- [ ] Complete originality and editorial review.

## Before production merge

- [ ] Preserve current URL slugs and canonical behavior unless a separately reviewed migration plan is approved.
- [ ] Keep production article updates in `content/blog/` separate from the operations proposal.
- [ ] Confirm frontmatter against `src/lib/blog/validation.ts`.
- [ ] Confirm one clear page title/H1 and useful H2/H3 structure.
- [ ] Confirm the app-generated BlogPosting and breadcrumb schema are valid and not duplicated.
- [ ] Check title and meta description length and relevance; avoid keyword stuffing.
- [ ] Confirm image rights, descriptive filename, and meaningful alt text.
- [ ] Confirm mobile readability, accessibility, and page performance.
- [ ] Check sitemap inclusion and canonical URL after deployment.
- [ ] Run the project's relevant tests and production build.

## Product-claim checks

Compare every product statement with `content/operations/research/verified-product-capabilities.json` and the live pricing page. Do not imply that FinFlow Track provides automatic bank feeds, receipt OCR, tax filing, payroll, integrations, or public API unless those capabilities are independently verified and added to the approved allowlist.

## After publication

- [ ] Verify the exact public URL returns HTTP 200.
- [ ] Confirm rendered title, description, canonical, robots directive, and schema.
- [ ] Inspect the page in mobile and desktop layouts.
- [ ] Submit or update sitemap only under the established release process.
- [ ] Record publication date and commit/PR reference.
- [ ] Annotate the SEO change log with the exact change and date.
- [ ] Monitor query × page performance after sufficient data accumulates; do not judge from one day of data.
- [ ] Track organic engaged sessions and article-to-signup attribution without sending customer financial or transaction data to analytics.

## Stage 6 policy boundary

The repository's current policy is dry-run and has `publishingEnabled: false`. This package does not change that policy, activate scheduled publication, or grant production approval. Passing automated checks still requires human editorial sign-off.
