import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/api-reference")({
  component: ApiReferencePage,
  head: () => ({
    meta: [
      { title: "FinFlow Track API Reference | Payroll Journal Import" },
      {
        name: "description",
        content:
          "FinFlow Track REST API documentation for importing balanced payroll journal entries from external payroll systems.",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.finflowtrack.com/api-reference" }],
  }),
});

const curlExample = `curl --request POST \\\
  --url https://www.finflowtrack.com/api/v1/journal-entries \\\
  --header "Content-Type: application/json" \\\
  --header "X-API-Key: $FINFLOW_API_KEY" \\\
  --data '{
    "entry_date": "2027-01-31",
    "reference": "PAY-2027-01",
    "memo": "January payroll journal",
    "external_source": "payroll-provider",
    "external_id": "payroll-run-2027-01",
    "currency": "RWF",
    "lines": [
      { "account_code": "5000", "description": "Gross wages", "debit": 3500000, "credit": 0 },
      { "account_code": "2100", "description": "Payroll deductions payable", "debit": 0, "credit": 500000 },
      { "account_code": "1010", "description": "Net salaries paid", "debit": 0, "credit": 3000000 }
    ]
  }'`;

const responseExample = `{
  "journal_entry_id": "7f3b…",
  "status": "posted",
  "duplicate": false
}`;

function ApiReferencePage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <section className="border-b">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <p className="text-sm font-semibold text-primary">Developer documentation · API v1</p>
          <h1 className="mt-4 text-4xl font-bold md:text-5xl">FinFlow Track API</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">
            Send balanced journal entries from an external payroll or finance system directly into a
            selected FinFlow Track company ledger.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/login" className="rounded-lg bg-primary px-5 py-3 text-primary-foreground">
              Sign in to create an API key
            </Link>
            <a href="/openapi.yaml" className="rounded-lg border px-5 py-3">
              OpenAPI specification
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-10 px-6 py-14">
        <div>
          <h2 className="text-2xl font-semibold">Current API coverage</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            API v1 currently supports authenticated, company-scoped journal creation for external
            payroll imports. It is not yet a general read/write API for customers, invoices, balances,
            employees, payslips, or reports.
          </p>
        </div>

        <div className="rounded-xl border p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Endpoint</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-bold text-green-800">POST</span>
            <code className="break-all text-sm">https://www.finflowtrack.com/api/v1/journal-entries</code>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Imports and posts one balanced journal entry to the company associated with the API key.
            The company ID is never accepted from the request body.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">1. Create an API key</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            API access is available on active Business and Enterprise plans. Sign in to FinFlow Track,
            select the target company, then open Settings → API access. Only an active company owner
            or administrator can create a key. Copy the secret when it is created; it is stored as a
            SHA-256 hash and cannot be viewed again. Owners and administrators can revoke keys.
          </p>
          <p className="mt-3 leading-7 text-muted-foreground">
            Keep the key in a server-side secret manager. Do not expose it in browser code, public
            repositories, spreadsheets, or client-side applications.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">2. Authenticate each request</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            Send the company API key in the X-API-Key header over HTTPS. Every key is restricted to
            one company and the journal_entries:write scope.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm"><code>{`X-API-Key: ff_live_…`}</code></pre>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">3. Send a payroll journal</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            Use account codes from the company’s Chart of Accounts. The currency must be the
            company’s base currency. Each line must contain either a positive debit or a positive
            credit, and the journal totals must balance to two decimal places.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-xs leading-6"><code>{curlExample}</code></pre>
          <p className="mt-3 text-sm text-muted-foreground">
            The example account codes and amounts are illustrative. Replace them with the actual
            active account codes and amounts for the target company.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">Request fields</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-muted/50">
                <tr><th className="p-3">Field</th><th className="p-3">Required</th><th className="p-3">Description</th></tr>
              </thead>
              <tbody className="divide-y">
                <tr><td className="p-3 font-mono">entry_date</td><td className="p-3">Yes</td><td className="p-3">Valid date in YYYY-MM-DD format.</td></tr>
                <tr><td className="p-3 font-mono">external_source</td><td className="p-3">Yes</td><td className="p-3">Payroll system identifier, up to 80 characters.</td></tr>
                <tr><td className="p-3 font-mono">external_id</td><td className="p-3">Yes</td><td className="p-3">Unique payroll-run identifier from that source, up to 120 characters.</td></tr>
                <tr><td className="p-3 font-mono">lines</td><td className="p-3">Yes</td><td className="p-3">Between 2 and 100 balanced lines using account_code, debit, credit, and optional description.</td></tr>
                <tr><td className="p-3 font-mono">currency</td><td className="p-3">No</td><td className="p-3">Three-letter currency code; if provided, it must match the company base currency.</td></tr>
                <tr><td className="p-3 font-mono">reference, memo</td><td className="p-3">No</td><td className="p-3">Optional journal reference and description.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">4. Response</h2>
          <p className="mt-3 text-muted-foreground">A newly created journal returns HTTP 201.</p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-4 text-sm"><code>{responseExample}</code></pre>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A retry using the same external_source and external_id and the same normalized payload
            returns HTTP 200 with duplicate: true and the original journal ID. Reusing that pair
            with a different payload returns HTTP 409.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">5. Limits and validation</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted-foreground">
            <li>60 requests per minute per API key.</li>
            <li>Maximum request body: 256 KB; maximum journal lines: 100.</li>
            <li>Account codes must exist, be active, and belong to the API key’s company.</li>
            <li>All amounts must be non-negative, finite, and have no more than two decimal places.</li>
            <li>Debits and credits must balance before the journal can be posted.</li>
            <li>Revoked keys and keys whose creator is no longer an active company owner or admin are rejected.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-2xl font-semibold">HTTP status codes</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[520px] text-left text-sm">
              <tbody className="divide-y">
                <tr><td className="p-3 font-mono">201</td><td className="p-3">Journal created and posted.</td></tr>
                <tr><td className="p-3 font-mono">200</td><td className="p-3">Idempotent duplicate; original journal returned.</td></tr>
                <tr><td className="p-3 font-mono">400 / 415</td><td className="p-3">Malformed JSON or unsupported content type.</td></tr>
                <tr><td className="p-3 font-mono">401</td><td className="p-3">Missing, invalid, revoked, or unauthorized API key.</td></tr>
                <tr><td className="p-3 font-mono">409</td><td className="p-3">External ID reused with different journal content.</td></tr>
                <tr><td className="p-3 font-mono">413 / 422</td><td className="p-3">Request too large or journal validation failed.</td></tr>
                <tr><td className="p-3 font-mono">429</td><td className="p-3">Rate limit exceeded.</td></tr>
                <tr><td className="p-3 font-mono">500 / 503</td><td className="p-3">Temporary server or database failure.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border p-5">
          <h2 className="text-xl font-semibold">Need a different integration?</h2>
          <p className="mt-2 leading-7 text-muted-foreground">
            The current API supports payroll journal posting only. Contact FinFlow Track to discuss
            additional endpoints, read access, or a specific payroll provider mapping.
          </p>
          <a className="mt-4 inline-block font-medium text-primary underline" href="mailto:support@finflowtrack.com">
            support@finflowtrack.com
          </a>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
