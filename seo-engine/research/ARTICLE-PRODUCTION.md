# Stage C — Article Production Engine

## Draft pipeline

Stage C builds a research-backed editorial brief, invokes an explicitly configured article
generator, validates its Markdown and stores each draft outside the public blog. The normal
pipeline is opt-in: no provider is called unless ARTICLE_GENERATOR_ENABLED=true and a
compatible endpoint and model are configured.

The provider adapter uses an OpenAI-compatible chat-completions contract and is wired into
Scheduler 2. It does not select a paid provider, create credentials, or enable generation by
default. Scheduler 2 reads the repository variable ARTICLE_GENERATOR_ENABLED (default false),
ARTICLE_GENERATOR_ENDPOINT and ARTICLE_GENERATOR_MODEL, plus the server-only secret
ARTICLE_GENERATOR_API_KEY. A local endpoint is only reachable when the runner can reach that
host; a GitHub-hosted runner cannot reach a developer's personal localhost.

## Originality screening

Generated drafts are compared with the repository's existing article inventory using normalized
five-word shingles, Jaccard overlap and containment. A high-overlap result blocks the draft.
This is an internal-inventory text screen, not an external plagiarism database or a semantic
originality guarantee. Every passing draft still requires human originality, attribution and
quotation review.

Generated drafts must preserve the brief's exact title, description and slug, cite every supplied
verified evidence source with its supplied URL, and avoid unverified external source links. Missing
citations or metadata drift blocks the package before it can enter the reviewer queue. These checks
are deterministic link/metadata checks; they do not prove that each cited source semantically
supports every sentence. Human fact-checking remains mandatory.

Draft packages also carry the public blog's category and tags and must include `draft: true` in
frontmatter. Never copy an operations draft directly into `content/blog`: the public blog schema
also requires an approved author and publication date. New articles remain blocked from publication
until a reviewer explicitly approves the byline; the publication step assigns the date and runs the
complete production build before committing any live content.

The editorial approval endpoint requires a byline selected from the private active-author allowlist.
The selected author is stored in the approval row and returned by an exact readback check; the
reviewer interface does not display internal reviewer UUIDs. A new article cannot proceed to the
publisher without this approved author metadata.

## Public-article duplicate guard

The topic/cannibalization check uses the same publication boundary as the public blog:
articles with frontmatter `draft: true` are excluded; committed Markdown articles without that
flag are treated as publicly live. Unpublished drafts therefore cannot be mistaken for an
existing public landing page.

When a query matches an existing public article, the pipeline proposes an
`UPDATE_EXISTING_PUBLIC_ARTICLE` action, retains the existing slug/canonical URL, and records
constructive update guidance: refresh intent-aligned metadata, add genuinely missing reader
answers, replace stale claims with current primary-source evidence, preserve accurate sections
and useful links, and only update the published date after substantive work. Exact GSC landing
page matches take precedence; inferred topical overlaps remain human-review decisions.

This is a repository inventory check, not a crawl of every URL on the live domain. Because the
public blog is built from `content/blog/*.md`, the committed source inventory is the primary
index. Human review remains required before any update can be approved or published.

## Authenticated editorial approval

The seo-editorial-approval Supabase Edge Function verifies the caller's bearer token with
Supabase Auth, then submits the verified Auth user ID to a service-role-only transactional RPC.
The RPC checks the reviewer allowlist, operation, exact revision ID and SHA-256 content hash,
then appends a durable decision. The reviewer allowlist is intentionally empty until an
administrator explicitly adds approved reviewer Auth user IDs to
seo_ops.editorial_reviewers in the isolated acceptance project.

The in-memory hash helper is not an authentication mechanism. The authenticated Edge Function
and database RPC are the only intended approval path. Approval means editorial approval of a
draft only; it does not enable deployment or publication.

## Durable revision handling

A stable operation key is used for the same opportunity and reporting period. The revision
advancement RPC serializes updates, enforces sequential revision numbers, supersedes the prior
PROPOSED revision, stores the exact Markdown and hash, and updates the operation's current hash
atomically. Approved operations cannot be silently rewritten. Independent readback still checks
the operation, source records and complete revision before the draft is marked ready for review.

## Article performance attribution

Scheduler 3 groups actual GSC page rows and GA4 organic landing-page rows by /blog/<slug>.
It persists per-article, per-source, date-range snapshots. The report distinguishes
PAGE_LEVEL_DIRECT URL measurements from aggregate scheduler totals.

Revision attribution remains UNKNOWN unless a verified deployment-to-revision mapping exists.
Page-level clicks, sessions or key events are not proof that a particular content revision
caused a change, and they do not establish that an article caused a user registration or
activation. No user-level tracking or personal visitor data is added by this stage.

## Scheduled editorial calendar and release

The 30-day calendar is committed at
`content/operations/editorial-calendar/30-day-calendar.md`; the publisher reads its
machine-readable release slots from `content/operations/editorial-calendar/publishing-schedule.json`.
The period is December 3, 2026 through January 1, 2027. Releases are targeted for 05:00
Africa/Kigali (03:00 UTC) on the six dates specified in that file. The publisher workflow
checks the calendar in Kigali time and passes the exact expected slug and date to the
production Edge Function. A queued approval for a different slug is not substituted.

The existing authenticated exact-revision approval, approved-author allowlist, word-count
validation, full production build, Vercel deployment check, public URL, canonical,
indexability, and sitemap verification remain mandatory. Only one next-in-line calendar
article should be approved at a time.

The workflow remains disabled unless the repository variable
`ARTICLE_PUBLISHING_ENABLED` is set to `true`. The production
`seo-article-publisher` Supabase Edge Function must also be redeployed with the
`schedule` event added to its GitHub OIDC allowlist. The repository patch does not
change repository variables, deploy the function, approve article revisions, or
publish content. GitHub scheduled events are best-effort rather than an exact-time SLA.

## Security and rollout

- Draft files and publication packages remain outside `content/blog/` until the approved publisher runs.
- The Stage C draft pipeline remains separate from the Stage D publisher; Scheduler 2 retains `DRY_RUN=true`, `PUBLISH_ENABLED=false`, `CONTENT_UPDATE_ENABLED=false`, and `PRODUCTION_CONTENT_WRITE_ALLOWED=false`.
- Scheduled Stage D releases require an explicit authenticated editorial approval for the exact content hash and target, plus the separate repository publishing variable and production OIDC identity verification.
- The production publisher Edge Function must be redeployed before it will accept scheduled OIDC events.
- No Supabase migration, production database update, repository variable change, Edge Function deployment, or live article publication is performed by this repository patch.
- Never weaken the approval, author, build, deployment, or public-URL checks to meet a publication date.

## Remaining gates before operational activation

1. Ensure the production publisher Edge Function source is deployed with the scheduled-event allowlist change in this branch.
2. Verify the production GitHub OIDC preflight from the default branch without publishing.
3. Confirm the repository variable `ARTICLE_PUBLISHING_ENABLED` is enabled only after all release gates have passed.
4. Prepare, fact-check, and hash-approve the first calendar article; keep later entries unapproved until their release slot.
5. Confirm the exact expected slug appears in the due-day publisher claim and that the full production build and URL verification succeed.
