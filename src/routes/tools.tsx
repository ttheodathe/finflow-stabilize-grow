import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Calculator, FileText, Receipt, Search, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FreeBusinessAttractions } from "@/components/FreeBusinessAttractions";

const SITE_URL = "https://www.finflowtrack.com";
const PAGE_URL = `${SITE_URL}/tools`;

const freeTools = [
  {
    icon: FileText,
    title: "Free Invoice Generator",
    description:
      "Create a professional invoice, calculate line items and tax, and download a PDF without creating an account.",
    href: "/tools/invoice-generator" as const,
    action: "Create an invoice",
    category: "Invoicing",
  },
  {
    icon: Calculator,
    title: "Break-Even Calculator",
    description:
      "Estimate the sales needed to cover fixed and variable costs, model target profit, and review your margin of safety.",
    href: "/tools/break-even-calculator" as const,
    action: "Calculate break-even",
    category: "Business planning",
  },
  {
    icon: Search,
    title: "Free Accounting Software Finder",
    description:
      "Compare free accounting plans by country, invoice volume, team size, deployment preference, and key workflow needs.",
    href: "/tools/free-accounting-software-finder" as const,
    action: "Find accounting software",
    category: "Software research",
  },
  {
    icon: Receipt,
    title: "Ecommerce Payout Checker",
    description:
      "Estimate an online-store payout from sales, refunds, and fees, then compare it with the amount deposited.",
    href: "/tools/ecommerce-payout-checker" as const,
    action: "Check a payout",
    category: "Cash flow",
  },
];

export const Route = createFileRoute("/tools")({
  component: ToolsPage,
  head: ({ matches }) => {
    // This file is also the layout parent of /tools/* routes. Its canonical
    // and CollectionPage schema must not leak into individual tool pages.
    const isToolsIndex = !matches.some(({ pathname }) => pathname.startsWith("/tools/"));

    return {
      meta: [
        { title: "Free Business Finance Tools and Calculators | FinFlow Track" },
        {
          name: "description",
          content:
            "Use free business finance tools, calculators, and practical guides for sales records and cash flow planning.",
        },
        { name: "robots", content: "index, follow" },
        { property: "og:title", content: "Free Business Finance Tools | FinFlow Track" },
        {
          property: "og:description",
          content:
            "Practical free tools for invoicing, business planning, accounting software research, and ecommerce payouts.",
        },
        { property: "og:type", content: "website" },
        { property: "og:url", content: PAGE_URL },
      ],
      ...(isToolsIndex
        ? {
            links: [{ rel: "canonical", href: PAGE_URL }],
            scripts: [
              {
                type: "application/ld+json",
                children: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "CollectionPage",
                  name: "Free Business Finance Tools",
                  url: PAGE_URL,
                  description:
                    "A collection of free browser-based business finance tools for invoicing, planning, accounting software research and payout checking.",
                  isPartOf: { "@type": "WebSite", name: "FinFlow Track", url: SITE_URL },
                }),
              },
            ],
          }
        : {}),
    };
  },
});

function ToolsPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b bg-gradient-subtle">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-foreground">Free tools</span>
            </nav>
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Free to use · No signup required
              </div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Free tools for clearer business finances
              </h1>
              <p className="mt-5 text-lg leading-8 text-muted-foreground">
                Get practical answers to everyday finance tasks. Create invoices, plan for
                break-even, compare accounting software, and check ecommerce payouts—all from one
                place.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight">Choose a free tool</h2>
            <p className="mt-2 text-muted-foreground">
              Each tool is designed for a specific task. Open the one that matches what you need.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
            {freeTools.map((tool) => (
              <article
                key={tool.href}
                className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <tool.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                    {tool.category}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold">{tool.title}</h3>
                <p className="mt-3 flex-1 leading-7 text-muted-foreground">{tool.description}</p>
                <Link
                  to={tool.href}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {tool.action}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <FreeBusinessAttractions />

        <section aria-labelledby="business-record-tools-heading" className="border-t bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="mb-8 max-w-2xl">
              <h2
                id="business-record-tools-heading"
                className="text-2xl font-semibold tracking-tight"
              >
                Free business record templates and calculators
              </h2>
              <p className="mt-2 text-muted-foreground">
                Open a dedicated tool page with practical instructions, FAQs and downloadable files.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              <a
                href="/tools/business-book-builder"
                className="rounded-xl border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <h3 className="font-semibold">Business Book Builder</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Create a daily sales book, cash book, expense register or purchase book.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">
                  Build a business book <ArrowRight className="h-4 w-4" />
                </span>
              </a>
              <a
                href="/tools/13-week-cash-flow-forecast"
                className="rounded-xl border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <h3 className="font-semibold">13-Week Cash Flow Forecast</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Estimate weekly receipts, payments and your projected cash balance.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">
                  Build a cash forecast <ArrowRight className="h-4 w-4" />
                </span>
              </a>
              <a
                href="/tools/receivables-aging-calculator"
                className="rounded-xl border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <h3 className="font-semibold">Receivables Aging Calculator</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Group outstanding customer invoices by how long they have been overdue.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">
                  Review receivables <ArrowRight className="h-4 w-4" />
                </span>
              </a>
            </div>
          </div>
        </section>

        <section aria-labelledby="finance-guides-heading" className="border-t bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="mb-8 max-w-2xl">
              <h2 id="finance-guides-heading" className="text-2xl font-semibold tracking-tight">
                Practical finance guides
              </h2>
              <p className="mt-2 text-muted-foreground">
                Step-by-step resources to help you organize sales records and plan future cash
                needs.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <article className="rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-xl font-semibold">
                  Sales Book Format for Small Businesses
                </h3>
                <p className="mt-3 leading-7 text-muted-foreground">
                  Learn which columns to include, how to record cash and credit sales, and how to
                  review customer balances.
                </p>
                <Link
                  to="/blog/$slug"
                  params={{ slug: "sales-book-format" }}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Read the sales book guide
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
              <article className="rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Calculator className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-xl font-semibold">Cash Flow Forecast Template Guide</h3>
                <p className="mt-3 leading-7 text-muted-foreground">
                  Build a weekly forecast, estimate when money will arrive and leave, and identify
                  possible cash gaps earlier.
                </p>
                <Link
                  to="/blog/$slug"
                  params={{ slug: "cash-flow-forecast-template" }}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Read the cash flow guide
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section className="border-t bg-muted/30">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold">Need more than a one-off tool?</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                FinFlow Track helps you keep invoices, expenses, customers, and business reports
                together in one workspace.
              </p>
            </div>
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Start with FinFlow Track
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
