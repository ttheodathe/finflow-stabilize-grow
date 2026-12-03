import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Laptop,
  Search,
  Server,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  findAccountingSoftware,
  type BankPreference,
  type DeploymentPreference,
  type FinderCountry,
  type InvoiceVolume,
  type TeamSize,
} from "@/lib/accounting-software-finder";

const SITE_URL = "https://www.finflowtrack.com";
const PAGE_URL = SITE_URL + "/tools/free-accounting-software-finder";

const COUNTRIES: { value: FinderCountry; label: string }[] = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "AU", label: "Australia" },
  { value: "RW", label: "Rwanda" },
  { value: "OTHER", label: "Another country" },
];

export const Route = createFileRoute("/tools/free-accounting-software-finder")({
  component: FreeAccountingSoftwareFinderPage,
  head: () => ({
    meta: [
      { title: "Free Accounting Software Finder for Small Business | FinFlow Track" },
      {
        name: "description",
        content:
          "Find free accounting software options by country, invoices, team size, accountant access and cloud or desktop preference. Compare plan limits and official sources.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Free Accounting Software Finder" },
      {
        property: "og:description",
        content:
          "Compare free accounting plans against your country's availability, team size, invoice volume and workflow needs.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "FinFlow Track Free Accounting Software Finder",
          url: PAGE_URL,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description:
            "A browser-based comparison helper that filters publicly documented free accounting software plans by country, team size, invoice volume and deployment preference.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Does the Finder check accounting software availability in my country?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "It checks the regional scope stated in the cited provider sources. When a source does not confirm availability in your country, the Finder says so and asks you to verify directly with the provider.",
              },
            },
            {
              "@type": "Question",
              name: "Are all the options cloud accounting software?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. The Finder separates hosted cloud plans from desktop software and self-hosted downloads because their setup, access, backup and maintenance requirements differ.",
              },
            },
            {
              "@type": "Question",
              name: "Does the Finder send my answers to FinFlow Track?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. The comparison is calculated in your browser. The Finder does not ask for financial records, contact details or an account.",
              },
            },
          ],
        }),
      },
    ],
  }),
});

function SelectField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  hint,
}: {
  id: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  hint?: string;
}) {
  return (
    <label htmlFor={id} className="block min-w-0 space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <span className="block text-xs leading-5 text-muted-foreground">{hint}</span>}
    </label>
  );
}

function SoftwareCard({
  match,
}: {
  match: ReturnType<typeof findAccountingSoftware>["matches"][number];
}) {
  const { plan } = match;
  const tierClass =
    match.tier === "Potential match"
      ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300"
      : match.tier === "Check these trade-offs"
        ? "border-amber-600/30 bg-amber-600/10 text-amber-800 dark:text-amber-300"
        : "border-border bg-muted text-muted-foreground";
  const DeploymentIcon =
    plan.deployment === "cloud" ? Cloud : plan.deployment === "desktop" ? Laptop : Server;
  const deploymentLabel =
    plan.deployment === "cloud"
      ? "Cloud"
      : plan.deployment === "desktop"
        ? "Desktop"
        : "Self-hosted";

  return (
    <article className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold">{plan.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{plan.summary}</p>
        </div>
        <div className="shrink-0 rounded-full border px-3 py-1 text-sm font-semibold">
          {plan.price}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-muted-foreground">
          <DeploymentIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {deploymentLabel}
        </span>
        <span className={"rounded-full border px-2.5 py-1 font-medium " + tierClass}>
          {match.tier}
        </span>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <h4 className="text-sm font-semibold">What the free option includes</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {plan.included.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Limits to understand</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {plan.limits.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {match.reasons.length > 0 && (
        <div className="mt-5 rounded-xl bg-muted/50 p-4">
          <h4 className="text-sm font-semibold">Why it appears in your results</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {match.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {match.warnings.length > 0 && (
        <div className="mt-3 rounded-xl border border-amber-600/20 bg-amber-600/5 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <TriangleAlert className="h-4 w-4 text-amber-700 dark:text-amber-300" />
            Check before choosing
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {match.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 space-y-2 border-t pt-4 text-sm">
        <p className="text-muted-foreground">
          <strong className="text-foreground">Country note:</strong> {plan.regionalNote}
        </p>
        <p className="text-muted-foreground">
          <strong className="text-foreground">Setup:</strong> {plan.setupNote}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <a
          href={plan.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
        >
          {plan.sourceName} ↗
        </a>
        {plan.secondarySourceName && plan.secondarySourceUrl && (
          <a
            href={plan.secondarySourceUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            {plan.secondarySourceName} ↗
          </a>
        )}
        {plan.id === "finflow" && (
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4"
          >
            View FinFlow plans <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </article>
  );
}

function FreeAccountingSoftwareFinderPage() {
  const [country, setCountry] = useState<FinderCountry | "">("");
  const [deployment, setDeployment] = useState<DeploymentPreference>("cloud");
  const [invoiceVolume, setInvoiceVolume] = useState<InvoiceVolume>("low");
  const [teamSize, setTeamSize] = useState<TeamSize>("solo");
  const [accountantAccess, setAccountantAccess] = useState(false);
  const [bankPreference, setBankPreference] = useState<BankPreference>("either");
  const [hasSearched, setHasSearched] = useState(false);

  const answers = useMemo(() => {
    if (!country) return null;
    return { country, deployment, invoiceVolume, teamSize, accountantAccess, bankPreference };
  }, [country, deployment, invoiceVolume, teamSize, accountantAccess, bankPreference]);

  const result = useMemo(() => (answers ? findAccountingSoftware(answers) : null), [answers]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!country) return;
    setHasSearched(true);
  }

  function reset() {
    setCountry("");
    setDeployment("cloud");
    setInvoiceVolume("low");
    setTeamSize("solo");
    setAccountantAccess(false);
    setBankPreference("either");
    setHasSearched(false);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span>Tools</span>
          <span className="mx-2">/</span>
          <span className="text-foreground" aria-current="page">
            Accounting software finder
          </span>
        </nav>

        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            Free comparison tool · No account required
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Free Accounting Software Finder for Small Businesses
          </h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Compare free accounting options against your country, invoice volume, team size and
            working preferences. See the plan limits and original provider sources before choosing
            what to test.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            This is a comparison helper, not a universal ranking. It separates cloud plans from
            desktop and self-hosted software because they involve different responsibilities.
          </p>
        </header>

        <form
          onSubmit={submit}
          className="mt-9 rounded-2xl border bg-card p-5 shadow-sm sm:p-7"
          aria-labelledby="finder-questions-heading"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="finder-questions-heading" className="text-xl font-semibold">
                What does your business need?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose the closest answers. Change them and compare again.
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Reset answers
            </button>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <SelectField
              id="finder-country"
              label="Where is your business based?"
              value={country}
              onChange={setCountry}
              options={[{ value: "" as const, label: "Select a country" }, ...COUNTRIES]}
              hint="Availability and free-plan terms can vary by country."
            />
            <SelectField
              id="finder-deployment"
              label="Where should the software run?"
              value={deployment}
              onChange={setDeployment}
              options={[
                { value: "cloud", label: "Cloud / browser" },
                { value: "desktop", label: "Desktop application" },
                { value: "self-hosted", label: "My own server (self-hosted)" },
                { value: "any", label: "No preference" },
              ]}
            />
            <SelectField
              id="finder-invoices"
              label="How many invoices do you send each month?"
              value={invoiceVolume}
              onChange={setInvoiceVolume}
              options={[
                { value: "low", label: "1–2 invoices" },
                { value: "medium", label: "3–20 invoices" },
                { value: "high", label: "21 or more invoices" },
              ]}
            />
            <SelectField
              id="finder-team"
              label="How many people need access?"
              value={teamSize}
              onChange={setTeamSize}
              options={[
                { value: "solo", label: "Just me" },
                { value: "small", label: "2–5 people" },
                { value: "large", label: "6 or more people" },
              ]}
            />
            <SelectField
              id="finder-bank"
              label="Do you need automatic bank connections?"
              value={bankPreference}
              onChange={setBankPreference}
              options={[
                { value: "either", label: "No preference" },
                { value: "automatic", label: "Yes, automatic bank feeds are important" },
                { value: "manual", label: "No, manual records are acceptable" },
              ]}
              hint="A bank connection and manual reconciliation are not necessarily the same thing."
            />
            <label className="flex items-start gap-3 rounded-xl border p-4">
              <input
                type="checkbox"
                checked={accountantAccess}
                onChange={(event) => setAccountantAccess(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-input accent-primary"
              />
              <span>
                <span className="block text-sm font-medium">
                  I need an accountant to access the books
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  This is different from simply having a second employee user.
                </span>
              </span>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!country}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Find matching plans <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-xs text-muted-foreground">
              No personal or financial records are requested.
            </p>
          </div>
          {!country && (
            <p className="mt-3 text-sm text-muted-foreground" role="status">
              Select your business country to see regional notes and matches.
            </p>
          )}
        </form>

        {hasSearched && result && (
          <section className="mt-10" aria-live="polite" aria-labelledby="finder-results-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="finder-results-heading" className="text-2xl font-bold">
                  Your comparison results
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {COUNTRIES.find((item) => item.value === country)?.label} ·{" "}
                  {deployment === "any"
                    ? "No delivery preference"
                    : deployment === "cloud"
                      ? "Cloud / browser"
                      : deployment === "desktop"
                        ? "Desktop"
                        : "Self-hosted"}{" "}
                  · {invoiceVolume === "low" ? "1–2" : invoiceVolume === "medium" ? "3–20" : "21+"}{" "}
                  invoices/month
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                Plan sources checked December 3, 2026
              </span>
            </div>

            <div className="mt-5 rounded-xl border bg-muted/30 p-4 text-sm leading-6 text-muted-foreground">
              <strong className="text-foreground">How to read fit labels:</strong> They are a simple
              rules-based check against your answers and the limits stated by providers. They are
              not an endorsement, full product test or guarantee of regional eligibility.
            </div>

            {result.matches.length > 0 ? (
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {result.matches.map((match) => (
                  <SoftwareCard key={match.plan.id} match={match} />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border bg-card p-6">
                <h3 className="font-semibold">No listed plan matches all those preferences.</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try changing the delivery preference or compare the regional alternatives below.
                  This list is limited to plans with publicly documented details.
                </p>
              </div>
            )}

            {result.countryRestricted.length > 0 && (
              <div className="mt-8 rounded-2xl border border-amber-600/20 bg-amber-600/5 p-5 sm:p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  <TriangleAlert className="h-5 w-5 text-amber-700 dark:text-amber-300" />
                  Plans outside their published country scope
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  These providers state that their listed plan is not available to businesses in
                  your selected country. They are shown for transparency, not as recommendations.
                </p>
                <ul className="mt-4 space-y-3">
                  {result.countryRestricted.map(({ plan }) => (
                    <li key={plan.id} className="border-t border-amber-600/20 pt-3">
                      <a
                        href={plan.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-primary underline underline-offset-4"
                      >
                        {plan.name} ↗
                      </a>
                      <p className="mt-1 text-sm text-muted-foreground">{plan.regionalNote}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <section className="mt-14 grid gap-8 border-t pt-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold">What the Finder compares</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Results use the free-plan details published by each provider. A plan can be a
              potential match while still having a country, user, invoice or banking caveat. Read
              the provider's current terms before creating an account or moving records.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Published user and invoice limits
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Accountant access and automatic bank-feed notes
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Cloud, desktop and self-hosted delivery models
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Official provider links for independent verification
              </li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-muted/30 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Your answers stay in this page
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              This Finder runs its comparisons in your browser. It does not ask for your name,
              email, bank details, transactions or customer information, and it does not connect to
              accounting-provider accounts.
            </p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Provider plans can change. The cited pages are the authority for current pricing,
              eligibility and feature limits.
            </p>
          </div>
        </section>

        <section className="mt-12 border-t pt-10">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Read before you choose</h2>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Link
              to="/blog/$slug"
              params={{ slug: "free-accounting-software-for-small-business" }}
              className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <h3 className="font-semibold group-hover:text-primary">
                Free Accounting Software for Small Business
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Read the broader comparison of free plans, limits, country restrictions and
                selection questions.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Read the comparison <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link
              to="/pricing"
              className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <h3 className="font-semibold group-hover:text-primary">Review FinFlow Track plans</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Check the Free plan and compare the paid features and company/user limits before
                choosing a workflow.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                View FinFlow pricing <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>

        <section className="mt-12 border-t pt-10">
          <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <article>
              <h3 className="font-semibold">
                Is the Finder a ranking of the best accounting software?
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                No. It compares published plan details against the preferences you selected. It does
                not run product tests, audit providers or declare one option universally best.
              </p>
            </article>
            <article>
              <h3 className="font-semibold">Does a free plan mean every feature is free?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                No. Free plans can have limits on users, invoices, companies, reports, bank
                connections, support or regional eligibility. Check each provider's current terms.
              </p>
            </article>
            <article>
              <h3 className="font-semibold">Why are desktop and self-hosted options separate?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                They can avoid a monthly subscription, but the business may need to manage
                installation, storage, backups, hosting, security updates and access itself.
              </p>
            </article>
            <article>
              <h3 className="font-semibold">Does the Finder know whether my bank is supported?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                No. It highlights whether a provider documents a bank connection on the listed plan.
                Support for a particular bank, payment service or country must be checked with the
                provider.
              </p>
            </article>
          </div>
        </section>

        <p className="mt-10 text-xs leading-5 text-muted-foreground">
          Educational comparison only. Prices, features, free-plan limits, regional availability and
          provider terms may change. Confirm important details directly with each provider. This
          tool does not provide accounting, tax, legal or financial advice.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
