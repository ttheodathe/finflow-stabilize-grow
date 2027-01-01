import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const CreateCompanyApiKeyInput = z.object({
  companyId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
});

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function createSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const hex = Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `ff_live_${hex}`;
}

export const createCompanyApiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => CreateCompanyApiKeyInput.parse(input))
  .handler(async ({ data, context }) => {
    const { data: auth, error: authError } = await context.supabase.auth.getUser();
    if (authError || !auth.user) {
      throw new Error("Your session has expired. Sign in again to create an API key.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const admin = supabaseAdmin as any;
    const { data: permitted, error: permissionError } = await admin.rpc("company_has_api_access", {
      p_company_id: data.companyId,
      p_user_id: auth.user.id,
    });

    if (permissionError) {
      console.error("[company-api] Entitlement check failed", permissionError.message);
      throw new Error("FinFlow Track could not verify this company's API access. Please try again.");
    }
    if (!permitted) {
      throw new Error(
        "API access requires an active Business or Enterprise plan and an active company owner or administrator.",
      );
    }

    const plaintextKey = createSecret();
    const keyHash = await sha256Hex(plaintextKey);
    const { error: insertError } = await admin.from("company_api_keys").insert({
      company_id: data.companyId,
      created_by: auth.user.id,
      name: data.name,
      key_prefix: plaintextKey.slice(0, 16),
      key_hash: keyHash,
      scopes: ["journal_entries:write"],
    });

    if (insertError) {
      console.error("[company-api] API key creation failed", insertError.message);
      throw new Error("FinFlow Track could not create the API key. Please try again.");
    }
    return { plaintextKey };
  });
