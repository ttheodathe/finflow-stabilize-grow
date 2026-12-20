import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowRight, BookOpen, Calculator, Clock3 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FreeBusinessAttractions } from "@/components/FreeBusinessAttractions";
import { rememberFinanceToolAttribution, trackEvent } from "@/lib/analytics";

const SITE_URL = "https://www.finflowtrack.com";

const pages = {
  "business-book-builder": {
    tool: "books" as const,
    title: "Free Business Book Template and Builder | FinFlow Track",
    description:
      "Create a daily sales book, cash book, expense book or purchase register online. Add records and export an Excel-compatible file, PDF or CSV.",
    heading: "Free Business Book Builder",
    intro:
      "Create a practical business book for everyday transactions. Choose a sales, cash, expense or purchase register, add entries and export a copy for your records.",
    benefit:
      "A consistent business book helps you see what was sold, received or spent, and gives you a clearer record to review.",
    steps: [
      "Choose the register that matches the activity you want to record.",
      "Enter the date, reference, description, amount and payment method.",
      "Add rows as needed, review the total and export your register.",
    ],
    faq: [
      [
        "What is a business book?",
        "A business book is a structured record of transactions such as sales, cash receipts, expenses or purchases. The right register depends on the activity being tracked.",
      ],
      [
        "Can I use this as a daily sales book?",
        "Yes. Choose Daily sales book and record each sale with its date, reference, description, amount and payment method.",
      ],
      [
        "Can I export the records?",
        "Yes. Export a spreadsheet-compatible Excel XML workbook, a PDF copy or a CSV file. Check the downloaded file before using it as an official record.",
      ],
    ],
    icon: BookOpen,
  },
  "13-week-cash-flow-forecast": {
    tool: "forecast" as const,
    title: "Free 13-Week Cash Flow Forecast Template | FinFlow Track",
    description:
      "Build a rolling 13-week cash flow forecast. Enter opening cash, expected receipts and payments, then export your forecast to Excel, PDF or CSV.",
    heading: "Free 13-Week Cash Flow Forecast",
    intro:
      "Plan near-term cash with a rolling 13-week forecast. Enter the cash you expect to receive and pay each week to estimate your closing balance and spot possible shortfalls earlier.",
    benefit:
      "A weekly forecast turns upcoming receipts and payments into a practical view of expected cash availability. It is an estimate, not a guarantee of future cash.",
    steps: [
      "Enter the opening cash balance for the forecast period.",
      "Estimate receipts and payments for each of the next 13 weeks.",
      "Review the projected closing balance and export the forecast for discussion.",
    ],
    faq: [
      [
        "What is a 13-week cash flow forecast?",
        "It is a short-term planning schedule that estimates cash coming in and going out over 13 weeks, updating the expected closing balance each week.",
      ],
      [
        "What should I include as receipts?",
        "Include realistic expected cash inflows such as customer payments and other business receipts, using the timing you currently expect.",
      ],
      [
        "Does the forecast guarantee I will have enough cash?",
        "No. It is only as reliable as the assumptions entered. Update it when customer payment dates, costs or other expectations change.",
      ],
    ],
    icon: Calculator,
  },
  "receivables-aging-calculator": {
    tool: "aging" as const,
    title: "Free Accounts Receivable Aging Calculator | FinFlow Track",
    description:
      "Calculate unpaid invoice balances by age: current, 1–30, 31–60, 61–90 and over 90 days. Export your receivables aging report.",
    heading: "Free Accounts Receivable Aging Calculator",
    intro:
      "Organize unpaid customer invoices by how long they have been outstanding. Enter each due date and balance to group receivables into useful aging ranges.",
    benefit:
      "An aging view helps a business review overdue balances, prioritize follow-up and understand how much customer cash remains outstanding.",
    steps: [
      "Set the report date you want to use for the calculation.",
      "Add each customer, invoice reference, due date and outstanding balance.",
      "Review the aging buckets and total, then export the report.",
    ],
    faq: [
      [
        "What is an accounts receivable aging report?",
        "It groups unpaid customer invoices by how long they have been outstanding, helping a business review current and overdue balances.",
      ],
      [
        "Which aging buckets does this calculator use?",
        "It shows not overdue, 1–30 days, 31–60 days, 61–90 days and over 90 days.",
      ],
      [
        "Does it automatically contact customers?",
        "No. This calculator organizes the balances entered on the page. It does not send reminders or connect to your accounting records.",
      ],
    ],
    icon: Clock3,
  },
} as const;

type ToolSlug = keyof typeof pages;

export const Route = createFileRoute("/tools/$tool")({
  component: ToolLandingPage,
  head: ({ params }) => {
    const page = pages[params.tool as ToolSlug];
    if (!page)
      return {
        meta: [
          { title: "Business Finance Tool | FinFlow Track" },
          { name: "robots", content: "noindex, follow" },
        ],
      };
    const url = `${SITE_URL}/tools/${params.tool}`;
    return {
      meta: [
        { title: page.title },
        { name: "description", content: page.description },
        { name: "robots", content: "index, follow" },
        { property: "og:title", content: page.title },
        { property: "og:description", content: page.description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: page.heading,
            url,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            description: page.description,
            publisher: { "@type": "Organization", name: "FinFlow Track", url: SITE_URL },
            mainEntity: {
              "@type": "FAQPage",
              mainEntity: page.faq.map(([question, answer]) => ({
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer },
              })),
            },
          }),
        },
      ],
    };
  },
});

function ToolLandingPage() {
  const { tool } = Route.useParams();
  const page = pages[tool as ToolSlug];
  useEffect(() => {
    if (page) trackEvent("finance_tool_landing_view", { tool_name: page.tool });
  }, [page]);
  if (!page) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Tool not found</h1>
        <p className="mt-3 text-muted-foreground">Choose a finance tool from our tools library.</p>
        <Link
          to="/tools"
          className="mt-6 inline-flex items-center gap-2 font-semibold text-primary"
        >
          Browse all tools <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
    );
  }
  const Icon = page.icon;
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
              <Link to="/tools" className="hover:text-foreground">
                Free tools
              </Link>
              <span className="mx-2">/</span>
              <span className="text-foreground">{page.heading}</span>
            </nav>
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm text-muted-foreground">
                <Icon className="h-4 w-4 text-primary" />
                Free browser-based tool · No signup required
              </div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{page.heading}</h1>
              <p className="mt-5 text-lg leading-8 text-muted-foreground">{page.intro}</p>
            </div>
          </div>
        </section>
        <FreeBusinessAttractions initialTool={page.tool} />
        <section className="border-t">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
            <div>
              <h2 className="text-2xl font-semibold">How to use this tool</h2>
              <ol className="mt-5 list-decimal space-y-3 pl-5 leading-7 text-muted-foreground">
                {page.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="text-2xl font-semibold">Why keep this record?</h2>
              <p className="mt-5 leading-7 text-muted-foreground">{page.benefit}</p>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Your entries remain in this page and are not sent to FinFlow Track. Exported files
                are generated in your browser. This resource is for planning and recordkeeping and
                is not accounting, tax, legal or financial advice.
              </p>
            </div>
          </div>
        </section>
        <section className="border-t bg-muted/20">
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
            <div className="mt-6 divide-y">
              {page.faq.map(([question, answer]) => (
                <article key={question} className="py-5">
                  <h3 className="font-semibold">{question}</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">{answer}</p>
                </article>
              ))}
            </div>
            <div className="mt-8 rounded-xl border bg-card p-6">
              <h2 className="text-xl font-semibold">Want your business records in one place?</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                FinFlow Track brings invoicing, expense tracking, customer records and financial
                reports into one workspace.
              </p>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                onClick={() => {
                  rememberFinanceToolAttribution(page.tool);
                  trackEvent("finance_tool_signup_click", { tool_name: page.tool });
                }}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground"
              >
                Start with the Free plan <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
