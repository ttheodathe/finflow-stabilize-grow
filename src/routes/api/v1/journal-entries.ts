import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const MAX_BODY_BYTES = 256 * 1024;
const RATE_LIMIT_PER_MINUTE = 60;

const JournalLineSchema = z.object({
  account_code: z.string().trim().min(1).max(64),
  description: z.string().trim().max(255).optional(),
  debit: z.number().finite().nonnegative().max(1_000_000_000_000).optional().default(0),
  credit: z.number().finite().nonnegative().max(1_000_000_000_000).optional().default(0),
}).strict();

const JournalPayloadSchema = z.object({
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reference: z.string().trim().max(120).optional(),
  memo: z.string().trim().max(500).optional(),
  external_source: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9._:-]+$/),
  external_id: z.string().trim().min(1).max(120),
  currency: z.string().trim().length(3).optional(),
  lines: z.array(JournalLineSchema).min(2).max(100),
}).strict();

function json(body: Record<string, unknown>, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export const Route = createFileRoute("/api/v1/journal-entries")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const contentType = request.headers.get("content-type") ?? "";
        if (!contentType.toLowerCase().includes("application/json")) {
          return json({ error: "Content-Type must be application/json" }, 415);
        }

        const rawBody = await request.text();
        if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
          return json({ error: "Request body exceeds the 256 KB limit" }, 413);
        }

        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(rawBody);
        } catch {
          return json({ error: "Request body must contain valid JSON" }, 400);
        }

        const parsed = JournalPayloadSchema.safeParse(parsedJson);
        if (!parsed.success) {
          return json({
            error: "Invalid journal payload",
            details: parsed.error.issues.map((issue) => ({
              path: issue.path.join("."),
              message: issue.message,
            })),
          }, 422);
        }

        const payload = parsed.data;
        const date = new Date(`${payload.entry_date}T00:00:00.000Z`);
        if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== payload.entry_date) {
          return json({ error: "entry_date must be a valid calendar date in YYYY-MM-DD format" }, 422);
        }

        const invalidLine = payload.lines.some((line) => {
          const debit = line.debit ?? 0;
          const credit = line.credit ?? 0;
          return (debit === 0 && credit === 0) || (debit > 0 && credit > 0);
        });
        if (invalidLine) {
          return json({ error: "Each journal line must contain either a positive debit or a positive credit, not both" }, 422);
        }

        const debitCents = payload.lines.reduce((sum, line) => sum + Math.round((line.debit ?? 0) * 100), 0);
        const creditCents = payload.lines.reduce((sum, line) => sum + Math.round((line.credit ?? 0) * 100), 0);
        if (debitCents <= 0 || debitCents !== creditCents) {
          return json({ error: "Journal debits must equal credits and be greater than zero" }, 422);
        }

        const apiKey = request.headers.get("X-API-Key")?.trim();
        if (!apiKey || apiKey.length < 32 || apiKey.length > 160) {
          return json({ error: "A valid X-API-Key header is required" }, 401);
        }

        const { supabaseAdmin: adminClient } = await import("@/integrations/supabase/client.server");
        const admin = adminClient as any;
        const keyHash = await sha256Hex(apiKey);

        const { data: keyRow, error: keyError } = await admin
          .from("company_api_keys")
          .select("id, company_id, created_by, scopes, revoked_at")
          .eq("key_hash", keyHash)
          .maybeSingle();

        if (keyError) {
          console.error("[api/v1/journal-entries] API key lookup failed", keyError.message);
          return json({ error: "API authentication is temporarily unavailable" }, 503);
        }
        if (!keyRow || keyRow.revoked_at || !(keyRow.scopes ?? []).includes("journal_entries:write")) {
          return json({ error: "Invalid, revoked, or insufficiently scoped API key" }, 401);
        }

        const { data: apiEntitled, error: entitlementError } = await admin.rpc(
          "company_has_api_access",
          { p_company_id: keyRow.company_id, p_user_id: keyRow.created_by },
        );

        if (entitlementError) {
          console.error("[api/v1/journal-entries] API entitlement check failed", entitlementError.message);
          return json({ error: "API entitlement could not be verified" }, 503);
        }
        if (!apiEntitled) {
          return json({ error: "API access requires an active Business or Enterprise plan and an active company owner or administrator." }, 403);
        }

        const { data: company, error: companyError } = await admin
          .from("companies")
          .select("id, currency, user_id")
          .eq("id", keyRow.company_id)
          .maybeSingle();

        if (companyError || !company) {
          console.error("[api/v1/journal-entries] Company lookup failed", companyError?.message);
          return json({ error: "The API key is not attached to an available company" }, 401);
        }

        const { data: creatorMembership, error: membershipError } = await admin
          .from("company_members")
          .select("role, status")
          .eq("company_id", keyRow.company_id)
          .eq("user_id", keyRow.created_by)
          .eq("status", "active")
          .maybeSingle();

        if (membershipError) {
          console.error("[api/v1/journal-entries] Membership lookup failed", membershipError.message);
          return json({ error: "API authorization is temporarily unavailable" }, 503);
        }

        const creatorStillAdmin =
          company.user_id === keyRow.created_by ||
          (creatorMembership && ["owner", "admin"].includes(creatorMembership.role));

        if (!creatorStillAdmin) {
          return json({ error: "The API key creator is no longer an active company owner or admin" }, 401);
        }

        const requestedCurrency = payload.currency?.toUpperCase();
        if (requestedCurrency && requestedCurrency !== String(company.currency).toUpperCase()) {
          return json({
            error: "Journal currency must match the company's base currency",
            company_currency: company.currency,
          }, 422);
        }

        const { data: withinLimit, error: rateError } = await admin.rpc("consume_company_api_rate_limit", {
          p_api_key_id: keyRow.id,
          p_now: new Date().toISOString(),
          p_limit: RATE_LIMIT_PER_MINUTE,
        });

        if (rateError) {
          console.error("[api/v1/journal-entries] Rate-limit check failed", rateError.message);
          return json({ error: "API request could not be authorized at this time" }, 503);
        }
        if (!withinLimit) {
          return json({ error: "Rate limit exceeded: maximum 60 requests per minute per API key" }, 429);
        }

        const normalizedLines = payload.lines.map((line) => ({
          account_code: line.account_code,
          description: line.description ?? null,
          debit: line.debit ?? 0,
          credit: line.credit ?? 0,
        }));

        const canonicalPayload = JSON.stringify({
          entry_date: payload.entry_date,
          reference: payload.reference ?? null,
          memo: payload.memo ?? null,
          external_source: payload.external_source,
          external_id: payload.external_id,
          currency: requestedCurrency ?? String(company.currency).toUpperCase(),
          lines: normalizedLines,
        });
        const payloadHash = await sha256Hex(canonicalPayload);

        const { data: importResult, error: importError } = await admin.rpc("import_external_payroll_journal", {
          p_company_id: keyRow.company_id,
          p_created_by: keyRow.created_by,
          p_api_key_id: keyRow.id,
          p_entry_date: payload.entry_date,
          p_reference: payload.reference ?? null,
          p_memo: payload.memo ?? null,
          p_external_source: payload.external_source,
          p_external_id: payload.external_id,
          p_payload_hash: payloadHash,
          p_lines: normalizedLines,
        });

        if (importError) {
          const message = String(importError.message ?? "").toLowerCase();
          if (message.includes("idempotency conflict")) {
            return json({ error: "This external_source and external_id were already used with a different journal payload" }, 409);
          }
          if (
            message.includes("account code") ||
            message.includes("debits must equal") ||
            message.includes("journal lines") ||
            message.includes("each line") ||
            message.includes("line amounts") ||
            message.includes("creator") ||
            message.includes("api key") ||
            message.includes("external source")
          ) {
            return json({ error: importError.message }, 422);
          }
          console.error("[api/v1/journal-entries] Journal import failed", importError.message);
          return json({ error: "Journal import failed. Contact FinFlow Track support with your request timestamp." }, 500);
        }

        const result = Array.isArray(importResult) ? importResult[0] : importResult;
        if (!result?.journal_entry_id) {
          console.error("[api/v1/journal-entries] Unexpected import response");
          return json({ error: "Journal import failed" }, 500);
        }

        await admin
          .from("company_api_keys")
          .update({ last_used_at: new Date().toISOString() })
          .eq("id", keyRow.id);

        return json({
          journal_entry_id: result.journal_entry_id,
          status: result.status ?? "posted",
          duplicate: Boolean(result.duplicate),
        }, result.duplicate ? 200 : 201);
      },
    },
  },
});
