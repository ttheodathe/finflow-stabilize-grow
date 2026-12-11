import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteFooter } from "@/components/SiteFooter";
import {
  ArrowRight,
  Check,
  FileText,
  Receipt,
  BarChart3,
  Search,
  Globe2,
  Sparkles,
  Users,
  ShieldCheck,
  Building2,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PLANS, type PlanKey } from "@/lib/paddle/config";

const SITE_URL = "https://www.finflowtrack.com/";
const PAGE_TITLE = "Accounting Software for Small Businesses | FinFlow Track";
const PAGE_DESC =
  "Create invoices, track expenses, manage customers, and review financial reports. Start on the Free plan with FinFlow Track.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESC },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESC },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESC },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "FinFlow Track",
          url: SITE_URL,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          description: PAGE_DESC,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            description: "Free plan available; paid plans from $19/month",
          },
        }),
      },
    ],
  }),
  component: LandingPage,
});

/* ---------- Content (all claims verified against the codebase) ---------- */

const faqs = [
  {
    q: "Is there a free plan?",
    a: "Yes. You can sign up and start on the Free plan without a credit card. Paid plans add more companies, team members and features. See the pricing page for the current limits.",
  },
  {
    q: "Can I invoice in different currencies?",
    a: "Yes. You can invoice in the currency your customer uses, and exchange rates are locked when a transaction is recorded.",
  },
  {
    q: "Can I manage more than one business?",
    a: "Yes, on plans that include multiple companies. Each company has its own separate books, and you switch between them from one login.",
  },
  {
    q: "How is my financial data protected?",
    a: "Each company's records are kept separate and access is controlled by membership and role. Details are on our Security and Privacy pages.",
  },
  {
    q: "Does the AI Bookkeeper replace my accountant?",
    a: "No. It answers questions using the invoices and expenses in your account, and you should check important figures against your reports. It is available on the Professional and Business plans.",
  },
  {
    q: "Can I export my data?",
    a: "Yes. Reports can be exported to CSV and invoices to PDF.",
  },
];

const features = [
  {
    icon: FileText,
    title: "Invoicing",
    desc: "Create invoices, export them as PDF, email them to customers and share a secure online invoice link. Recurring invoices on paid plans.",
  },
  {
    icon: Receipt,
    title: "Expenses & bills",
    desc: "Track expenses and supplier bills by vendor and category, and reconcile against bank statement imports.",
  },
  {
    icon: BarChart3,
    title: "Financial reports",
    desc: "Profit & loss, balance sheet, cash flow, and receivables/payables aging, with CSV export and saved report filters.",
  },
  {
    icon: Globe2,
    title: "Multi-currency",
    desc: "Invoice in the currency your customer uses. Exchange rates are locked when a transaction is recorded.",
  },
  {
    icon: Building2,
    title: "Multiple companies",
    desc: "Switch between companies from one login, each with its own separate books. Company limits depend on your plan.",
  },
  {
    icon: Users,
    title: "Teams & roles",
    desc: "Invite your accountant or staff and control what each person can see and do.",
  },
];

const steps = [
  {
    title: "Create your business",
    desc: "Sign up, verify your email and set up your service business workspace.",
  },
  {
    title: "Send a client invoice",
    desc: "Add a customer, prepare an invoice and share it as a PDF, email or secure link.",
  },
  {
    title: "Record payments and expenses",
    desc: "Keep a record of payments received and the operating costs your business incurs.",
  },
  {
    title: "Review what is outstanding",
    desc: "Use invoice status and receivables reports to see which customer balances need attention.",
  },
];

const pricingOrder: PlanKey[] = ["free", "pro", "business", "enterprise"];

function planPrice(key: PlanKey) {
  const p = PLANS[key];
  if (p.priceMonthly === null) return "Custom";
  return `$${p.priceMonthly}`;
}

/* ---------- Page ---------- */

function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:shadow-elevated"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="pb-20 md:pb-0">
        <Hero />
        <HowItWorks />
        <Features />
        <FreeTools />
        <FinanceGuides />
        <Trust />
        <Pricing />
        <Faq />
        <CTA />
      </main>
      <MobileStickyCta />
      <SiteFooter />
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setSignedIn(Boolean(session)),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const navLink =
    "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" className="flex items-center gap-3" aria-label="FinFlow Track home">
          <img
            src="/logo.png"
            alt="FinFlow Track — Smart Finance. Clear Growth."
            className="h-9 w-auto max-w-[min(58vw,190px)] object-contain sm:h-10"
          />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <Link to="/features" className={navLink}>
            How it works
          </Link>
          <Link to="/guides" className={navLink}>
            Guides
          </Link>
          <Link to="/pricing" className={navLink}>
            Pricing
          </Link>
          <a href="#free-tools" className={navLink}>
            Free tools
          </a>
          <a href="#how-it-works" className={navLink}>
            How it works
          </a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {signedIn ? (
            <Button asChild size="sm" className="bg-gradient-hero shadow-glow hover:opacity-95">
              <Link to="/dashboard">Go to dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth" search={{ mode: "login" }}>
                  Sign in
                </Link>
              </Button>
              <Button asChild size="sm" className="bg-gradient-hero shadow-glow hover:opacity-95">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Get started free
                </Link>
              </Button>
            </>
          )}
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 min-w-[5.5rem] items-center justify-center gap-2 rounded-lg border-2 border-primary bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{open ? "Close" : "Menu"}</span>
        </button>
      </div>
      {open && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-background px-4 py-3 shadow-lg sm:px-6 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            <Link
              to="/features"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Features
            </Link>
            <Link
              to="/guides"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Guides
            </Link>
            <Link
              to="/pricing"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Pricing
            </Link>
            <a
              href="#free-tools"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Free tools
            </a>
            <a
              href="#how-it-works"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              How it works
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {signedIn ? (
                <Button asChild size="sm" className="bg-gradient-hero">
                  <Link to="/dashboard">Go to dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/auth" search={{ mode: "login" }}>
                      Sign in
                    </Link>
                  </Button>
                  <Button asChild size="sm" className="bg-gradient-hero">
                    <Link to="/auth" search={{ mode: "signup" }}>
                      Get started free
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-subtle">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-16 md:pb-24 md:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="secondary"
            className="mb-6 gap-1.5 border-border/60 bg-card/80 px-3 py-1.5 text-xs font-medium"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Finance clarity for service businesses
          </Badge>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
            Turn every invoice into a clearer picture of your cash flow.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl">
            Create and share client invoices, record the payments you receive, track operating
            expenses and see which customer balances still need attention.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="bg-gradient-hero shadow-glow hover:opacity-95">
              <Link to="/auth" search={{ mode: "signup" }}>
                Start free <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Free plan available · No credit card needed to sign up ·{" "}
            <Link to="/auth" search={{ mode: "login" }} className="underline underline-offset-2">
              Already have an account? Sign in
            </Link>
          </p>
        </div>

        <ReportsPreview />
      </div>
    </section>
  );
}

/**
 * Conceptual product preview using real invoice concepts from the application.
 * Every customer and amount shown here is illustrative sample data.
 */
function ReportsPreview() {
  const invoices = [
    {
      number: "INV-1048",
      customer: "Northstar Studio",
      due: "Due Nov 24",
      amount: "$1,250",
      status: "Awaiting payment",
    },
    {
      number: "INV-1047",
      customer: "Brightline Consulting",
      due: "Due Nov 16",
      amount: "$840",
      status: "Overdue",
    },
    {
      number: "INV-1046",
      customer: "Fieldwork Digital",
      due: "Paid Nov 12",
      amount: "$2,100",
      status: "Paid",
    },
  ];
  return (
    <figure className="mx-auto mt-14 max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-elevated">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-5 py-4">
          <div>
            <div className="text-sm font-semibold">Invoice overview</div>
            <div className="mt-0.5 text-xs text-muted-foreground">
              Illustrative service-business workspace
            </div>
          </div>
          <span className="rounded-full bg-secondary/15 px-3 py-1 text-xs font-semibold text-secondary-foreground">
            Sample workspace
          </span>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-3">
          <div className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted-foreground">Invoices issued</div>
            <div className="mt-2 text-2xl font-semibold tabular-nums">12</div>
            <div className="mt-1 text-xs text-muted-foreground">Example count</div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted-foreground">Recorded as paid</div>
            <div className="mt-2 text-2xl font-semibold tabular-nums">$4,200</div>
            <div className="mt-1 text-xs text-muted-foreground">Example amount</div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted-foreground">Still outstanding</div>
            <div className="mt-2 text-2xl font-semibold tabular-nums text-primary">$2,090</div>
            <div className="mt-1 text-xs text-muted-foreground">Example amount</div>
          </div>
        </div>
        <div className="overflow-x-auto px-5 pb-5">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-3 pr-4 font-medium">Invoice</th>
                <th className="py-3 pr-4 font-medium">Customer</th>
                <th className="py-3 pr-4 font-medium">Due date</th>
                <th className="py-3 pr-4 text-right font-medium">Amount</th>
                <th className="py-3 pl-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.number} className="border-b border-border/70 last:border-0">
                  <td className="py-3 pr-4 font-medium">{invoice.number}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{invoice.customer}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{invoice.due}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{invoice.amount}</td>
                  <td className="py-3 pl-4 text-right">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        invoice.status === "Paid"
                          ? "bg-secondary/15 text-secondary-foreground"
                          : invoice.status === "Overdue"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        Conceptual preview. All names, counts and amounts are illustrative, not customer records or
        product performance claims.
      </figcaption>
    </figure>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center">
          <Badge variant="secondary" className="mb-4">
            Getting started
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            From company setup to cash flow clarity in four steps
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-border bg-card p-7">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-hero text-sm font-bold text-primary-foreground">
                {i + 1}
              </div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-gradient-subtle py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Features
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            A clearer view of the money moving through your business
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Follow the money from the invoice you send to the payment you record and the expenses
            you manage.{" "}
            <Link to="/features" className="font-medium text-primary underline underline-offset-2">
              See all features
            </Link>
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40"
            >
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
                <f.icon className="h-6 w-6 text-primary-foreground" strokeWidth={2.2} />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FreeTools() {
  const tools = [
    {
      icon: FileText,
      title: "Free Invoice Generator",
      description:
        "Create a professional invoice, add your line items and download a PDF. Use it without creating an account.",
      href: "/tools/invoice-generator" as const,
      action: "Create an invoice",
    },
    {
      icon: BarChart3,
      title: "Break-Even Calculator",
      description:
        "Estimate the sales needed to cover your costs, explore a target profit and understand your margin of safety.",
      href: "/tools/break-even-calculator" as const,
      action: "Calculate break-even",
    },
    {
      icon: Search,
      title: "Free Accounting Software Finder",
      description:
        "Compare free accounting plans by country, invoice volume, team size and the features that matter to your business.",
      href: "/tools/free-accounting-software-finder" as const,
      action: "Find a suitable plan",
    },
    {
      icon: Receipt,
      title: "Ecommerce Payout Checker",
      description:
        "Break down sales, refunds and fees to estimate an online-store payout and compare it with your bank deposit.",
      href: "/tools/ecommerce-payout-checker" as const,
      action: "Check a payout",
    },
  ];

  return (
    <section id="free-tools" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Free business tools
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Useful finance tools, ready when you need them
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Try these free tools without signing up. When you need a place to keep your business
            records together, explore FinFlow Track.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
          {tools.map((tool) => (
            <article
              key={tool.title}
              className="rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40"
            >
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
                <tool.icon className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold">{tool.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {tool.description}
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to={tool.href}>
                  {tool.action} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinanceGuides() {
  return (
    <section
      aria-labelledby="finance-guides-heading"
      className="border-t border-border bg-background py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Free finance education
          </Badge>
          <h2 id="finance-guides-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
            Practical guides for everyday business finances
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Learn how to keep clearer sales records and plan for the cash your business will need.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
              <FileText className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-semibold">Sales Book Format for Small Businesses</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Set up a sales register, record cash and credit transactions, track outstanding
              balances, and review sales consistently.
            </p>
            <Link
              to="/blog/$slug"
              params={{ slug: "sales-book-format" }}
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Read the sales book guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
          <article className="rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
              <BarChart3 className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-semibold">Cash Flow Forecast Template Guide</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Estimate weekly receipts and payments, calculate closing cash, and identify possible
              cash gaps before they become urgent.
            </p>
            <Link
              to="/blog/$slug"
              params={{ slug: "cash-flow-forecast-template" }}
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Read the cash flow guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Browse more practical resources in the{" "}
          <Link to="/tools" className="font-medium text-primary underline underline-offset-2">
            Free Business Tools
          </Link>{" "}
          library.
        </p>
      </div>
    </section>
  );
}

function AiSection() {
  return (
    <section id="ai" className="scroll-mt-20 py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-2">
        <div>
          <Badge variant="secondary" className="mb-4 gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> AI Bookkeeper
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Ask questions about your books in plain language
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            The AI Bookkeeper answers questions using your own invoices and expenses. It is
            available on the {PLANS.pro.name} and {PLANS.business.name} plans. Always check
            important figures against your reports.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "How much did I spend on software this quarter?",
              "Which customers have overdue invoices?",
              "What were my biggest expenses last month?",
            ].map((q) => (
              <li key={q} className="flex items-start gap-3 text-sm">
                <Check className="mt-0.5 h-4 w-4 flex-none text-secondary" aria-hidden="true" />
                <span className="text-foreground/90">{q}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevated">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-hero">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="text-sm font-semibold">AI Bookkeeper</div>
            </div>
            <div className="space-y-4 pt-5">
              <div className="ml-auto max-w-xs rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                Which customers have overdue invoices?
              </div>
              <div className="max-w-sm rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm">
                The assistant lists your overdue invoices by customer, based on the records in your
                account.
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-center text-xs text-muted-foreground">
            Example interaction. Real answers depend on your own data.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Trust() {
  const items = [
    {
      icon: ShieldCheck,
      title: "Separate books per company",
      desc: "Each company's records are kept separate, and access is controlled by membership and role.",
    },
    {
      icon: Users,
      title: "Role-based permissions",
      desc: "Decide who on your team can view or change financial records.",
    },
    {
      icon: FileText,
      title: "Your data, your records",
      desc: "Export reports to CSV and invoices to PDF whenever you need them.",
    },
  ];
  return (
    <section className="bg-gradient-subtle py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Built to protect your financial data
          </h2>
          <p className="mt-4 text-muted-foreground">
            Read how we handle security on our{" "}
            <Link to="/security" className="font-medium text-primary underline underline-offset-2">
              Security
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-medium text-primary underline underline-offset-2">
              Privacy
            </Link>{" "}
            pages.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((b) => (
            <div key={b.title} className="rounded-2xl border border-border bg-card p-7">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/15">
                <b.icon className="h-5 w-5 text-secondary" aria-hidden="true" />
              </div>
              <h3 className="font-semibold">{b.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4">
            Pricing
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Start free. Upgrade when you need more.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Compare every plan in detail on the{" "}
            <Link to="/pricing" className="font-medium text-primary underline underline-offset-2">
              pricing page
            </Link>
            .
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-4">
          {pricingOrder.map((key) => {
            const p = PLANS[key];
            const highlighted = key === "pro";
            return (
              <div
                key={key}
                className={`relative flex flex-col rounded-2xl border p-7 ${
                  highlighted ? "border-primary bg-card shadow-elevated" : "border-border bg-card"
                }`}
              >
                {highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-hero px-3 py-1 text-xs font-semibold text-primary-foreground">
                    Most popular
                  </div>
                )}
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {p.name}
                </h3>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight">{planPrice(key)}</span>
                  {p.priceMonthly !== null && (
                    <span className="text-sm text-muted-foreground">/ month</span>
                  )}
                </div>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {p.features.slice(0, 5).map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className="mt-0.5 h-4 w-4 flex-none text-secondary"
                        aria-hidden="true"
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className={`mt-7 w-full ${highlighted ? "bg-gradient-hero hover:opacity-95" : ""}`}
                  variant={highlighted ? "default" : "outline"}
                >
                  {key === "free" ? (
                    <Link to="/auth" search={{ mode: "signup", plan: "free" }}>
                      Start free
                    </Link>
                  ) : key === "enterprise" ? (
                    <Link to="/contact">Contact us</Link>
                  ) : (
                    <Link to="/pricing">View {p.name} plan</Link>
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-gradient-subtle py-20">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-10 space-y-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-xl border border-border bg-card px-5 py-4 open:shadow-soft"
            >
              <summary className="cursor-pointer list-none font-medium marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Always-visible signup button on phones. Pure CSS, no JavaScript. */
function MobileStickyCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
      <Button asChild size="lg" className="w-full bg-gradient-hero shadow-glow">
        <Link to="/auth" search={{ mode: "signup" }}>
          Start free <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

function CTA() {
  return (
    <section className="px-6 pb-24">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-hero p-12 text-center shadow-glow md:p-16">
        <h2 className="text-3xl font-bold tracking-tight text-primary-foreground md:text-4xl">
          See where your business stands today
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-primary-foreground/90">
          Create a free account, add your company and send your first invoice.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="bg-card text-foreground hover:bg-card/90"
          >
            <Link to="/auth" search={{ mode: "signup" }}>
              Get started free <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/30 bg-white/10 text-primary-foreground hover:bg-white/20"
          >
            <Link to="/auth" search={{ mode: "login" }}>
              Sign in
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
