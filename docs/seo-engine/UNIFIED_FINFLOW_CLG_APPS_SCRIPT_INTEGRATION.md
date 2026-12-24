# Unified SEO copilot: FinFlow Track + CareerLift Global

Status: integration specification; not a claim that a Google Apps Script deployment exists.

## Purpose

Use one shared editorial operating standard and reporting discipline for two separate brands. Reuse research methods, source verification, quality review, Discover readiness, internal-link analysis, and conversion measurement. Keep each brand's audience, keywords, content inventory, analytics property, conversion events, and publishing destination separate.

## Brand boundaries

| Area | FinFlow Track | CareerLift Global |
| --- | --- | --- |
| Public site | https://www.finflowtrack.com/ | https://www.careerliftglobal.com/ |
| Audience | Freelancers, owner-led service firms, and small businesses | Students, graduates, job seekers, scholarship applicants, and professionals |
| Topics | Accounting workflows, sales records, cash flow, invoicing, expenses, bookkeeping, small-business finance | Jobs, scholarships, internships, fellowships, career development, application guidance |
| Primary conversion | Signup, completed onboarding, first qualifying invoice or expense, returning activation | Relevant opportunity engagement, audience opt-in, career-service enquiry |
| Search data | `sc-domain:finflowtrack.com`, GA4 property configured in FinFlow workflows | Separate CareerLift Search Console and GA4 properties; not connected to the FinFlow project |
| Publishing | GitHub repository and the existing Markdown/approval pipeline | CareerLift's own CMS/content workflow; do not write into FinFlow's repository |

Do not combine search terms, rankings, CTR, user journeys, audience lists, attribution, or performance totals between the two websites. Cross-brand links should be used only when they genuinely help the reader and the business context is clear.

## Shared editorial standard

The CareerLift Global SEO + AI Citation master prompt is adopted as a reusable editorial policy layer, not as a source of FinFlow topics or claims.

1. **Trust before reach:** accuracy, user value, and source quality outrank publishing frequency.
2. **Primary-source verification:** use the authoritative employer, university, scholarship provider, regulator, or product documentation for claims about that source.
3. **Claim-to-source evidence:** maintain exact source URLs, source publisher, verification/retrieval date, supported claim, and caveats.
4. **Direct answer first:** give readers a concise answer near the beginning, then supporting context, instructions, exceptions, and next steps.
5. **Distinct search intent:** compare candidates with all published URLs and current query-to-page mappings. Update or expand the existing page when it already serves the intent.
6. **Human usefulness:** use original examples, clear tables, checklists, and meaningful interpretation; do not pad to a fixed word count or manufacture statistics, authority, testimonials, or outcomes.
7. **Discover and AI visibility:** use accurate editorial headlines, original relevant lead imagery, clear entity references, accessible page structure, and source-worthy passages. No markup, crawler setting, or writing pattern guarantees placement or citations.
8. **Conversion integrity:** include one relevant next step and measure the actual desired action; never infer signup, activation, selection, or revenue from clicks or impressions alone.
9. **Freshness integrity:** preserve original publication dates, record substantive review dates, and refresh changing opportunity/product facts from their responsible sources.
10. **Editorial review:** machine checks and model-generated drafts do not substitute for a human editorial decision.

### FinFlow-specific guardrails

- Verify every product capability and plan claim against the current product and `content/operations/research/verified-product-capabilities.json`.
- Keep accounting examples illustrative and distinguish educational content from personalized financial, tax, or legal advice.
- Use the FinFlow article frontmatter, Markdown renderer, structured-data, canonical, image, and CTA conventions.
- Keep the existing duplicate-intent, source-pack, approval, DRY_RUN, and production publishing controls in force.

### CareerLift-specific guardrails

- Confirm opportunity status, eligibility, location, funding, documents, deadlines, and application route against the official provider.
- Attribute provider statements precisely and surface uncertainty or conflicting sources.
- Clearly state that CareerLift is an information/discovery platform, not the employer, university, scholarship provider, or decision-maker.
- Preserve the CareerLift content output requirements: SEO title, description, slug, primary/secondary keywords, search intent, audience, category, labels, lead-image concept, article, related opportunities, internal-link plan, official sources, appropriate service/audience CTA, Discover notes, freshness plan, and editorial quality check.
- Never invent an official application link, scholarship requirement, deadline, eligibility rule, testimonial, or service price.

## Execution architecture

### FinFlow Track execution core

The existing three GitHub Actions schedulers remain the FinFlow execution core:

- Scheduler 1 collects and scores first-party GSC evidence.
- Scheduler 2 selects and prepares one qualified new-article candidate and one qualified existing-page update candidate when evidence and quality gates allow.
- Scheduler 3 independently collects and reports GSC/GA4 performance and available activation aggregates.

The schedulers currently point to the isolated SEO acceptance Supabase project `bufbyfwstdqvwnkhyrea`, not the production project. Their production-content mutation flags remain fail-closed. Drafts remain in the research/draft area until the authenticated approval and publisher flow accepts the exact revision. A scheduled workflow marked successful is not enough: verify that the work-bearing steps ran, artifacts were written, and persistence status is `PERSISTED`.

### CareerLift execution lane

CareerLift must have its own connected Search Console property, GA4 property, content inventory, opportunity ledger, CMS integration, and reporting dashboard. Until those first-party connections and the actual publishing automation are available, report public-site observations separately and label performance data as unavailable. Do not present public crawling or keyword estimates as Search Console or GA4 facts.

## Apps Script integration boundary

No Apps Script source file, `appsscript.json`, `clasp` project configuration, Apps Script deployment ID, or connected Apps Script tool was found in the connected FinFlow repository or available integration inventory during this review. Therefore this document is an integration contract, not a deployed integration.

When the actual Apps Script project is supplied and authorized, use Apps Script as a thin control/dashboard adapter—not as a second SEO engine or a parallel publisher.

The approved integration shape is:

1. Read a small, versioned daily summary for each brand from its own authenticated reporting source.
2. Display separate FinFlow and CareerLift dashboards, editorial queues, statuses, and next actions.
3. Allow users to open the relevant evidence, draft, and GitHub PR/CMS review item.
4. If a manual run button is needed, invoke only a narrowly scoped, authenticated workflow-dispatch endpoint; make the request idempotent and log actor, timestamp, brand, run ID, and result.
5. Do not copy service-role keys, Google service-account JSON, provider API keys, or reusable GitHub tokens into spreadsheet cells. Keep credentials in the correct secret store and request only the minimum scopes.
6. Do not let Apps Script auto-approve, merge, publish, change canonical/robots settings, modify production database schemas, or bypass the existing editorial and deployment gates.
7. Avoid duplicate time triggers. GitHub Actions remains the FinFlow scheduler; the CLG CMS lane owns its own approved publishing schedule.
8. Keep source-of-truth records in each system; the dashboard is a view and controlled trigger, not a new database of record.

Required before implementation: the current Apps Script project URL or script ID, its source files/export (including `appsscript.json`), the intended Google account/owners, the exact Sheets or dashboard to use, and the required authorized scopes. Do not paste secrets into chat.

## Acceptance checklist

- [ ] FinFlow scheduled work-bearing steps execute even when GitHub delays the scheduled event.
- [ ] Scheduler 1 → Scheduler 2 dependency is validated using an actual successful run and its artifact.
- [ ] Scheduler 3 reports provider availability and preserves unavailable values as null rather than zero.
- [ ] FinFlow records are written only to the intended isolated acceptance project until a separately reviewed production design is approved.
- [ ] New and refreshed content passes source, claim, duplicate-intent, frontmatter, internal-link, and build checks.
- [ ] Human editorial approval remains bound to the exact proposed content revision.
- [ ] CareerLift has separate GSC/GA4 properties and a verified CMS workflow before automated publishing is enabled.
- [ ] Apps Script source, identity, scopes, dashboard, and deployment are verified before describing it as integrated.
- [ ] Cross-brand reporting never adds or merges the two brands' metrics.
