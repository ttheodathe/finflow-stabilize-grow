import { useEffect, useState } from "react";
import { Copy, KeyRound, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase as client } from "@/integrations/supabase/client";
import { useActiveCompanyId } from "@/hooks/useActiveCompanyId";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const supabase = client as any;

type CompanyApiKey = {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
};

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

export function CompanyApiSettings() {
  const companyId = useActiveCompanyId();
  const [keys, setKeys] = useState<CompanyApiKey[]>([]);
  const [keyName, setKeyName] = useState("Payroll integration");
  const [newPlaintextKey, setNewPlaintextKey] = useState<string | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadKeys() {
    if (!companyId) {
      setKeys([]);
      setCanManage(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) {
      setKeys([]);
      setCanManage(false);
      setLoading(false);
      return;
    }

    const { data: member } = await supabase
      .from("company_members")
      .select("role, status")
      .eq("company_id", companyId)
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    const { data: company } = await supabase
      .from("companies")
      .select("user_id")
      .eq("id", companyId)
      .maybeSingle();

    const mayManage =
      company?.user_id === userId ||
      (member?.status === "active" && ["owner", "admin"].includes(member.role));
    setCanManage(Boolean(mayManage));

    const { data, error } = await supabase
      .from("company_api_keys")
      .select("id, name, key_prefix, scopes, last_used_at, revoked_at, created_at")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
      setKeys([]);
    } else {
      setKeys((data ?? []) as CompanyApiKey[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    void loadKeys();
    // loadKeys reads the active company and authenticated user for this tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  async function createKey() {
    if (!companyId || !canManage || saving) return;
    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (!userId) throw new Error("Sign in again to create an API key.");

      const plaintextKey = createSecret();
      const keyHash = await sha256Hex(plaintextKey);
      const { error } = await supabase.from("company_api_keys").insert({
        company_id: companyId,
        created_by: userId,
        name: keyName.trim() || "Payroll integration",
        key_prefix: plaintextKey.slice(0, 16),
        key_hash: keyHash,
        scopes: ["journal_entries:write"],
      });

      if (error) throw error;
      setNewPlaintextKey(plaintextKey);
      setKeyName("Payroll integration");
      await loadKeys();
      toast.success("API key created. Copy it now; it will not be shown again.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create API key.");
    } finally {
      setSaving(false);
    }
  }

  async function revokeKey(keyId: string) {
    if (!companyId || !canManage) return;
    const { error } = await supabase
      .from("company_api_keys")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", keyId)
      .eq("company_id", companyId)
      .is("revoked_at", null);

    if (error) {
      toast.error(error.message);
      return;
    }
    if (newPlaintextKey) setNewPlaintextKey(null);
    toast.success("API key revoked.");
    await loadKeys();
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Company API access</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Create a company-specific key for external payroll systems to send balanced journal entries
          into this company’s ledger. This key has write access to payroll journals only.
        </p>
      </div>

      {!companyId && (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">
          Select a company workspace to manage its API keys.
        </p>
      )}

      {canManage && companyId && (
        <div className="rounded-xl border p-4">
          <Label htmlFor="api-key-name">Key name</Label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input
              id="api-key-name"
              value={keyName}
              onChange={(event) => setKeyName(event.target.value)}
              placeholder="Payroll provider"
              maxLength={80}
            />
            <Button onClick={createKey} disabled={saving || !keyName.trim()}>
              <Plus className="mr-2 h-4 w-4" />
              {saving ? "Creating…" : "Create API key"}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Keys are shown once, stored only as SHA-256 hashes, and can be revoked at any time.
          </p>
        </div>
      )}

      {!canManage && companyId && !loading && (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">
          Only the company owner or an administrator can create and revoke API keys.
        </p>
      )}

      {newPlaintextKey && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:bg-amber-950">
          <p className="font-semibold">Copy this API key now</p>
          <p className="mt-1 text-xs text-muted-foreground">
            It will not be displayed again. Store it in your payroll provider’s server-side secret
            manager; never place it in browser code or source control.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-md border bg-background p-2 text-xs">
              {newPlaintextKey}
            </code>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                void navigator.clipboard.writeText(newPlaintextKey);
                toast.success("API key copied.");
              }}
              aria-label="Copy API key"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-xl border p-4">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4" />
          Permissions and limits
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Scope: journal_entries:write only; no customer, invoice, payroll-personnel, or report reads.</li>
          <li>Each key is tied to this company and is limited to 60 requests per minute.</li>
          <li>Imported journals must balance and use active account codes in this company’s chart of accounts.</li>
          <li>Repeated external_source + external_id values are deduplicated.</li>
        </ul>
        <p className="mt-3 text-sm">
          <a className="font-medium text-primary underline" href="/api-reference">
            Read the API documentation
          </a>
        </p>
      </div>

      <div>
        <h3 className="font-semibold">Existing keys</h3>
        {loading ? (
          <p className="mt-3 text-sm text-muted-foreground">Loading API keys…</p>
        ) : keys.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No API keys created for this company.</p>
        ) : (
          <div className="mt-3 divide-y rounded-xl border">
            {keys.map((key) => (
              <div key={key.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium">{key.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{key.key_prefix}…</p>
                  <p className="text-xs text-muted-foreground">
                    Created {new Date(key.created_at).toLocaleDateString()} ·{" "}
                    {key.last_used_at ? `Last used ${new Date(key.last_used_at).toLocaleString()}` : "Not used yet"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={key.revoked_at ? "text-xs text-destructive" : "text-xs text-green-700"}>
                    {key.revoked_at ? "Revoked" : "Active"}
                  </span>
                  {!key.revoked_at && canManage && (
                    <Button variant="outline" size="sm" onClick={() => void revokeKey(key.id)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
