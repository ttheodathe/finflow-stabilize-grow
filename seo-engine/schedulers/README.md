# Three-scheduler SEO operations

GitHub Actions cron expressions are UTC. Each workflow uses an `America/New_York` runtime gate and paired UTC cron entries so the daily operating window follows Eastern daylight-saving changes automatically. Scheduled runs are best-effort; GitHub may delay scheduled events, so these times are targets rather than a completion SLA.

- **Scheduler 1 — Search intelligence:** 9:05 AM US Eastern. Collects GSC evidence, scores page opportunities, runs selected technical checks, and persists run and opportunity records.
- **Scheduler 2 — Content operations:** 10:00 AM US Eastern. Requires a successful Scheduler 1 run for the same UTC day. It selects the daily content portfolio, validates targets against the Markdown inventory, creates dry-run editorial drafts, and persists proposal records.
- **Scheduler 3 — Performance and learning:** 10:50 AM US Eastern. Collects GSC and GA4 aggregates independently, preserves either source when the other fails, reports explicit per-source availability, and persists available performance snapshots.

For Kigali, the target run times are 15:05, 16:00, and 16:50 during US daylight time, and 16:05, 17:00, and 17:50 during US standard time.

These are the only three daily SEO scheduler workflows. The existing `seo-data-collection.yml` remains manual-dispatch only. The general CI workflow is not a scheduler.

## Safety contract

The production contract is fail-closed:

- `DRY_RUN=true`
- `PUBLISH_ENABLED=false`
- `CONTENT_UPDATE_ENABLED=false`
- `PRODUCTION_CONTENT_WRITE_ALLOWED=false`

Missing flags resolve to safe values. Invalid values and contradictory combinations throw errors. Scheduler 2 asserts this contract before processing its queue. The production values are explicitly set in every scheduler workflow.

## Approval and content operations

The GitHub content adapter delegates approval verification to `github-approval.mjs`. It checks the current open PR, exact base branch, referenced GitHub review, latest reviewer decision, reviewer repository permission, current PR head SHA, exact proposed file contents, operation marker, content hash, and a seven-day approval age. A caller-supplied approval object is a locator, not proof of identity.

The adapter supports repository Markdown create/update operations on an explicitly configured non-production staging branch. It binds approval to the exact path and content hash, stores immutable pre-update snapshots, rejects duplicate slugs and stale baselines, and writes operation records. Rollback supports new articles and updates; it checks the recorded blob SHA and refuses to overwrite a later concurrent change. Rollback is staging-only.

The adapter's public URL verifier currently checks HTTP success, expected title/text, and canonical URL. It does not yet verify Vercel deployment state/commit identity, noindex, sitemap, or RSS membership. A GitHub commit is not reported as publication success unless the configured URL check passes.

Scheduler 2 requires a persisted Scheduler 1 run ID and reads opportunity rows directly from Supabase through the service-role-only `seo_ops_get_opportunities` RPC. It expands persisted query samples, preserves null metrics, checks reporting-period freshness, compares target queries and intent against the frontmatter inventory, and flags competing pages before choosing an update or new-article path. It retrieves allowlisted official sources, records publisher/title/date/retrieval time/short supporting excerpts, maps claims to sources, and validates product claims against `content/operations/research/verified-product-capabilities.json`.

## Daily content portfolio

Scheduler 2 targets one new article and one existing-article update per day. `daily-content-portfolio.mjs` ranks persisted, fresh, complete, live Google Search Console candidates with at least 10 query impressions using observed impressions, clicks, CTR, and position, and requires a compatible approved source pack. An update slot requires an exact landing-page slug and matching search intent; a new-article slot requires no strong existing-content match. Excluded candidates retain explicit reason codes in the daily portfolio report. Fixture data, incomplete metrics, inferred cannibalization targets, and ambiguous exact-page intent are excluded. If either slot has no qualified candidate, it is explicitly reported as unfilled and the run is `PARTIAL`; the engine does not invent a topic or lower the source, freshness, or editorial quality gates.

The selector feeds no more than one candidate into each daily slot. The research pipeline still writes drafts only to `content/operations/research/drafts/`. The existing public blog reads Markdown from `content/blog/*.md` at build time, so an approved staging/production content operation must follow the existing blog frontmatter and build validation rather than creating another CMS. No public blog file is changed by the scheduled dry-run workflow.

## B7.1 research and editorial drafts

The research engine lives in `seo-engine/research/pipeline.mjs`; it reuses the existing content inventory, opportunity scoring, draft validator, Supabase store and content-operation ledger. It rejects stale or incomplete GSC evidence, unknown topics without an approved source pack, unresolved cannibalization, inaccessible or irrelevant sources, unverified claims, duplicate slugs, invalid frontmatter and substantial text overlap. Deterministic keyword matching is a screening layer only; it does not claim semantic fact-checking or originality certification.

Accepted drafts are written only under `content/operations/research/drafts/` and stored as `DRAFTED` content-operation proposals with the source register, claim map, content hash and `DRY_RUN_ONLY` marker. No generated Markdown is written to `content/blog/`. The fixture runner creates three explicitly synthetic candidates for tests; those fixture metrics are never accepted by scheduled Scheduler 2 runs. Fixture output is not live GSC evidence.

## Durable persistence

Scheduler 3 uses `collectPartial` so a GSC outage does not discard GA4 data and a GA4 outage does not discard GSC data. Unavailable provider metrics remain `null`; successful empty results remain numeric zero. `seo-engine/performance-learning.test.mjs` covers both one-source failure directions and report-level partial status.

The current GitHub scheduler workflows explicitly target acceptance project `bufbyfwstdqvwnkhyrea`; they are not production data pipelines. The production project `zjaamxvqjiymgfujrtjm` was queried only with SELECT statements during this review and was not modified. The acceptance project contains the private `seo_ops` schema with 11 RLS-enabled tables. Browser roles have no schema usage or table privileges; only `service_role` is granted access. Public-schema RPC entry points are executable only by `service_role` and write to the private schema.

The acceptance migrations provide RPCs for scheduler runs, opportunity ingestion and restricted opportunity retrieval, performance snapshots, activation snapshots, and target-bound content-operation proposals. The store client is server-only and uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Scheduler 1 and Scheduler 2 fail closed if persistence credentials are absent. All three schedulers derive unique persistence attempts from the GitHub workflow run number and retry attempt. Scheduler 3 writes an explicit `BLOCKED` or `FAILED` report and exits non-zero when required persistence is unavailable. It reports `PERSISTED` only after the scheduler run and every available source snapshot have been written successfully.

## Activation and attribution

The synthetic acceptance fixture verifies user-level counting across multiple companies and multiple users in one company. Activation requires a registered profile, completed onboarding after registration, and at least one persisted non-void invoice or persisted expense created at or after onboarding completion. A returning activated user has qualifying actions on at least two distinct UTC dates after onboarding. Duplicate actions on the same day do not inflate returning counts. The fixture covers incomplete onboarding, void invoices, deleted users, multiple companies, a user whose only accounting activity predates onboarding, and a user with one pre-onboarding action day plus one post-onboarding action day.

Stage B2 uses a private aggregate view defined by `supabase/migrations/20261120190000_seo_activation_readonly_aggregate_view.sql`. A non-login `seo_activation_aggregator` role owns the view and receives only the required source-column SELECT grants plus role-specific SELECT RLS policies. The login role `seo_activation_reader` receives SELECT on the nine-column aggregate view only; it receives no source-table privileges, no write privileges, no role membership, and no access to an exposed API schema. The view owner is not a table owner and does not have BYPASSRLS, so the source-table RLS policies still apply. The GitHub secret `SEO_PRODUCTION_READONLY_DATABASE_URL` must use the dedicated reader login with TLS. The migration deliberately leaves that role NOLOGIN; after migration review and approval, an operator can set a unique password and enable LOGIN. The collector executes only `select ... from seo_private.activation_aggregate` with a bounded timeout. Missing credentials leave activation blocked; configured connection/query failures produce a FAILED activation status and non-zero Scheduler 3 result. Successful counts are persisted only to the SEO acceptance project. The acceptance Supabase project does not contain the four production application source tables, so the new view migration is tested against synthetic source-table fixtures in the isolated PostgreSQL CI service, not applied to the acceptance or production project as part of CI.

The live production schema was confirmed read-only to contain `profiles.id/created_at`, `onboarding_progress.user_id/completed_at`, `invoices.user_id/created_at/status`, and `expenses.user_id/created_at`. The expense table has no status or reversal column. Persisted expense rows are therefore treated as qualifying, while hard-deleted rows are absent; a separately recorded offsetting expense cannot be identified as a reversal from these columns alone.

Attribution remains `UNKNOWN` unless consented first-party evidence is available. GSC query data is never treated as user-level attribution.

## Current boundaries

- Source-backed research, claim-to-source validation, keyword-cannibalization analysis, and a complete article-drafting pipeline remain incomplete.
- Content-operation proposals are persisted, but research records, draft revisions, authenticated approvals, deployment verifications, and rollback events are not yet fully integrated with the scheduler database.
- The acceptance approval verifier and adapter tests do not replace a real end-to-end staging publication/update test.
- The adapter does not yet verify Vercel deployment READY state, exact deployment commit, noindex, sitemap, or RSS behavior.
- The restricted aggregate-view migration has not been applied to production; the dedicated reader login and GitHub secret have not been validated end to end.
- No live production article is created, updated, deleted, or deployed by these workflows.

## 30-day calendar and separately gated article releases

The editorial calendar is stored at `content/operations/editorial-calendar/30-day-calendar.md`; its machine-readable release dates and exact slugs are in `content/operations/editorial-calendar/publishing-schedule.json`. The calendar covers December 3, 2026 through January 1, 2027, with six existing-URL refreshes targeted for 05:00 Africa/Kigali (03:00 UTC).

The approved-article publisher is a separate Stage D release path. Its daily cron checks the calendar in Kigali time and proceeds only on the six listed dates. It passes the exact expected slug and date to the production publisher. A queued approval for a different slug is not substituted. The existing exact-revision approval, active-author allowlist, complete build, Vercel status, public URL, canonical, indexability, and sitemap checks remain required.

Scheduled production release is disabled unless repository variable `ARTICLE_PUBLISHING_ENABLED=true`. The production `seo-article-publisher` Supabase Edge Function must also be redeployed with the `schedule` event added to its GitHub OIDC allowlist. The repo change does not alter repository variables, deploy the function, approve any article, or publish content. Keep only the next scheduled calendar item approved in the publication queue. GitHub scheduled events are best-effort and may be delayed; they are not an exact-time delivery SLA.

The research/content-operations workflows above remain draft-only. A calendar entry is not an approval, and the scheduled publisher fails closed outside the calendar dates or when the exact expected article is not approved.

