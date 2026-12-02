import { createClient } from "npm:@supabase/supabase-js@2.108.2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const issuer = "https://token.actions.githubusercontent.com";
const jwks = createRemoteJWKSet(
  new URL("https://token.actions.githubusercontent.com/.well-known/jwks"),
);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

async function verifyPublisherIdentity(request: Request) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("GitHub Actions OIDC token is required.");

  const audience = "finflowtrack-seo-publisher";
  const allowedRepository = "ttheodathe/finflow-stabilize-grow";
  const allowedRepositoryId = "1302272765";
  const allowedRepositoryOwner = "ttheodathe";
  const allowedRepositoryOwnerId = "305577581";
  const allowedRef = "refs/heads/main";
  const allowedWorkflowRef =
    "ttheodathe/finflow-stabilize-grow/.github/workflows/seo-publisher.yml@refs/heads/main";

  const { payload } = await jwtVerify(token, jwks, { issuer, audience });
  const allowedEvents = ["workflow_dispatch", "schedule"];
  if (
    payload.repository !== allowedRepository ||
    String(payload.repository_id || "") !== allowedRepositoryId ||
    payload.repository_owner !== allowedRepositoryOwner ||
    String(payload.repository_owner_id || "") !== allowedRepositoryOwnerId ||
    payload.ref !== allowedRef ||
    payload.workflow_ref !== allowedWorkflowRef ||
    !allowedEvents.includes(String(payload.event_name || ""))
  ) {
    throw new Error("GitHub Actions identity is not authorized to publish.");
  }
  return payload;
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let identity: Awaited<ReturnType<typeof verifyPublisherIdentity>>;
  try {
    identity = await verifyPublisherIdentity(request);
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Publisher identity rejected" },
      401,
    );
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceRoleKey) return json({ error: "Publisher service is not configured" }, 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (body.action === "ping") {
    return json({ ok: true, publisherIdentityVerified: true });
  }

  if (body.action === "claim") {
    const claimId = typeof body.claimId === "string" ? body.claimId : "";
    if (!/^[0-9a-f-]{36}$/i.test(claimId)) return json({ error: "Invalid claim id" }, 400);

    const isScheduled = String(identity.event_name || "") === "schedule";
    const expectedSlug = typeof body.expectedSlug === "string" ? body.expectedSlug : "";
    const scheduledDate = typeof body.scheduledDate === "string" ? body.scheduledDate : "";
    if (
      isScheduled &&
      (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(expectedSlug) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate) ||
        scheduledDate !== new Date().toISOString().slice(0, 10))
    ) {
      return json(
        {
          error:
            "Scheduled publishing requires today's calendar date and its exact expected slug.",
        },
        400,
      );
    }

    const { data, error } = await admin.rpc("seo_ops_claim_next_article_for_publication", {
      p_claim_id: claimId,
    });
    if (error)
      return json({ error: "Publication claim failed", code: error.code || "CLAIM_FAILED" }, 409);
    if (!data) return json({ claimed: false });

    // The database claim has a 20-minute lease. On a slug mismatch, let that
    // lease expire and publish nothing; never substitute another calendar item.
    if (isScheduled && data.slug !== expectedSlug) {
      return json({
        claimed: false,
        reason: "APPROVED_QUEUE_SLUG_DOES_NOT_MATCH_TODAYS_CALENDAR_SLOT",
      });
    }

    // The claim RPC returns only an author already verified against the private active allowlist.
    return json({
      claimed: true,
      claim: data,
      allowedAuthors: [data.approvedAuthor],
    });
  }

  if (body.action === "update") {
    const claimId = typeof body.claimId === "string" ? body.claimId : "";
    const status = typeof body.status === "string" ? body.status : "";
    if (!/^[0-9a-f-]{36}$/i.test(claimId)) return json({ error: "Invalid claim id" }, 400);

    const allowedStatuses = [
      "PULL_REQUEST_OPEN",
      "MERGED",
      "DEPLOYMENT_READY",
      "URL_VERIFIED",
      "FAILED",
      "STALE",
    ];
    if (!allowedStatuses.includes(status))
      return json({ error: "Invalid publication status" }, 400);

    const { data, error } = await admin.rpc("seo_ops_update_article_publication", {
      p_claim_id: claimId,
      p_status: status,
      p_github_branch: typeof body.githubBranch === "string" ? body.githubBranch : null,
      p_github_pr_number: Number.isInteger(body.githubPrNumber) ? body.githubPrNumber : null,
      p_commit_sha: typeof body.commitSha === "string" ? body.commitSha : null,
      p_published_content_hash:
        typeof body.publishedContentHash === "string" ? body.publishedContentHash : null,
      p_published_url: typeof body.publishedUrl === "string" ? body.publishedUrl : null,
      p_error_message:
        typeof body.errorMessage === "string" ? body.errorMessage.slice(0, 2000) : null,
    });
    if (error || data !== true) {
      return json(
        { error: "Publication state update failed", code: error?.code || "STATE_UPDATE_FAILED" },
        409,
      );
    }
    return json({ updated: true, claimId, status });
  }

  return json({ error: "Unsupported publisher action" }, 400);
});
