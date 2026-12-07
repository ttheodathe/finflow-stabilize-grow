import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  FileText,
  Globe2,
  Info,
  Landmark,
  Mail,
  MapPin,
  Package,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const PAGE_URL = "https://www.finflowtrack.com/about";
const PAGE_DESCRIPTION =
  "FinFlow Track is cloud accounting and financial management software for owner-led service businesses and small product sellers. Manage invoices, payments, expenses, inventory and financial reports.";

const faqs = [
  {
    question: "What is FinFlow Track?",
    answer:
      "FinFlow Track is cloud accounting and financial management software. It helps small businesses create invoices, manage customer records, record payments, track expenses and review financial reports.",
  },
  {
    question: "Who is FinFlow Track designed for?",
    answer:
      "FinFlow Track is designed primarily for owner-led service businesses, including consultants, freelancers, small agencies, IT and digital service providers, and cleaning or maintenance businesses. Small product sellers can also use its sales and inventory workflows.",
  },
  {
    question: "Does FinFlow Track have a free plan?",
    answer:
      "Yes. FinFlow Track offers a Free plan. Features and usage limits vary by plan; check the pricing page for current details.",
  },
  {
    question: "Can FinFlow Track connect directly to my bank?",
    answer:
      "FinFlow Track does not currently provide direct bank-feed connections. Supported workflows include importing bank statement data from CSV files; bank reconciliation availability depends on the plan.",
  },
  {
    question: "Does FinFlow Track include an AI Bookkeeper?",
    answer:
      "The AI Bookkeeper is available on paid plans. It can help users ask questions about financial information in their account, but its output should be checked and it does not replace a qualified accountant.",
  },
  {
    question: "Can I export financial information?",
    answer:
      "Financial reports can be exported to CSV, and invoices can be exported to PDF.",
  },
];

const capabilities = [
  {
    icon: FileText,
    title: "Invoicing",
    description:
      "Create customer invoices, share them by email or secure link, and download invoice PDFs. Recurring invoices are available on eligible paid plans.",
  },
  {
    icon: Users,
    title: "Customers and payments",
    description:
      "Keep customer records, record payments received, and review outstanding invoice balances.",
  },
  {
    icon: Wallet,
    title: "Expenses and bills",
    description:
      "Record business expenses and supplier bills so operating costs are reflected in your financial records.",
  },
  {
    icon: BarChart3,
    title: "Financial reports",
    description:
      "Review profit and loss, balance sheet, cash flow, and receivables or payables aging reports.",
  },
  {
    icon: Globe2,
    title: "Multi-currency",
    description:
      "Record transactions in supported currencies. The exchange rate is locked when a transaction is recorded.",
  },
  {
    icon: Package,
    title: "Product sales and inventory",
    description:
      "Small product businesses can record sales and manage inventory using features available on eligible paid plans.",
  },
  {
    icon: Landmark,
    title: "Bank statement workflows",
    description:
      "Import bank statement data from CSV files. Direct, automatic bank-feed connections are not currently available.",
  },
  {
    icon: Bot,
    title: "AI Bookkeeper",
    description:
      "Ask questions about financial information in your account with the AI Bookkeeper, available on paid plans.",
  },
];

const audiences = [
  "Consultants and freelancers",
  "Small marketing and creative agencies",
  "IT and digital service providers",
  "Cleaning and maintenance businesses",
  "Small product sellers",
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="border-b bg-gradient-subtle">
          <div className="mx-auto max-w-5xl px-6 py-20 text-center md:py-24">
            <Badge variant="secondary" className="mb-5">
              About FinFlow Track
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              Accounting and financial management for small businesses
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              FinFlow Track is cloud-based software for owner-led service businesses and small
              product sellers. It brings invoicing, payment records, expense tracking and financial
              reporting into one workspace.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-gradient-hero shadow-glow hover:opacity-95">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Start with the Free plan <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/features">Explore features</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="border-b py-16 md:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid gap-8 md:grid-cols-2 md:items-start">
              <div>
                <Badge variant="secondary" className="mb-4">
                  Company
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight">Built in Kigali, Rwanda</h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">
                  FinFlow Track is developed in Kigali, Rwanda, for small businesses that need a
                  practical way to keep track of sales, spending and financial performance. The
                  product is delivered online for businesses in supported markets.
                </p>
              </div>
              <Card className="border-border/60">
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="text-sm">Kigali, Rwanda</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <a href="mailto:support@finflowtrack.com" className="text-sm hover:text-primary">
                      support@finflowtrack.com
                    </a>
                  </div>
                  <div className="border-t border-border pt-4">
                    <p className="text-sm text-muted-foreground">
                      Product capabilities, plan limits and current prices are documented on the
                      public product pages.
                    </p>
                    <Link
                      to="/pricing"
                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                    >
                      View plans and pricing <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="border-b py-16 md:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <Badge variant="secondary" className="mb-4">
              Who it serves
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              Practical finance workflows for small teams
            </h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
              The primary audience is owner-led service businesses with small teams. FinFlow Track
              also supports small product sellers that need to record sales and manage stock.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {audiences.map((audience) => (
                <div
                  key={audience}
                  className="rounded-xl border border-border bg-card px-5 py-4 text-sm font-medium"
                >
                  {audience}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b bg-muted/20 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <Badge variant="secondary" className="mb-4">
              Product capabilities
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              What you can do with FinFlow Track
            </h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
              FinFlow Track combines day-to-day bookkeeping workflows with reports that help
              business owners understand what has been invoiced, paid, spent and remains outstanding.
              Some capabilities are limited to paid plans.
            </p>
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {capabilities.map((item) => (
                <Card key={item.title} className="border-border/60">
                  <CardContent className="p-6">
                    <item.icon className="h-6 w-6 text-primary" />
                    <h3 className="mt-4 font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/features" className="text-sm font-semibold text-primary hover:underline">
                Full feature list
              </Link>
              <Link to="/pricing" className="text-sm font-semibold text-primary hover:underline">
                Plan limits and pricing
              </Link>
              <Link to="/help" className="text-sm font-semibold text-primary hover:underline">
                Help center
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b py-16 md:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-6 md:p-8">
              <Info className="mt-0.5 h-6 w-6 flex-none text-primary" />
              <div>
                <h2 className="text-xl font-semibold">Important product details</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                  <li>
                    Direct bank-feed connections are not currently available. Bank statement
                    information can be imported using supported CSV workflows.
                  </li>
                  <li>
                    Feature availability and usage limits depend on the selected plan. Check the
                    pricing page before choosing a plan.
                  </li>
                  <li>
                    The AI Bookkeeper is an assistive feature, not a substitute for professional
                    accounting advice or review.
                  </li>
                  <li>
                    FinFlow Track is a web-based product. Do not assume native iOS or Android apps
                    or integrations are available unless listed on the current feature pages.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b bg-muted/20 py-16 md:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <Badge variant="secondary" className="mb-4">
              Frequently asked questions
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              FinFlow Track questions and answers
            </h2>
            <div className="mt-8 space-y-4">
              {faqs.map((faq) => (
                <Card key={faq.question} className="border-border/60">
                  <CardContent className="p-6">
                    <h3 className="font-semibold">{faq.question}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-16 md:py-20">
          <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-hero p-8 text-center shadow-glow md:p-14">
            <Building2 className="mx-auto h-8 w-8 text-primary-foreground" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-primary-foreground">
              See whether FinFlow Track fits your business
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-primary-foreground/85">
              Review the feature list and plan limits, or start with the Free plan and explore the
              core workflows.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Get started free
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 text-primary-foreground hover:bg-white/20"
              >
                <Link to="/contact">Contact us</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "About FinFlow Track | Accounting Software for Small Businesses" },
      { name: "description", content: PAGE_DESCRIPTION },
      { property: "og:title", content: "About FinFlow Track | Accounting Software for Small Businesses" },
      { property: "og:description", content: PAGE_DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About FinFlow Track",
          url: PAGE_URL,
          description: PAGE_DESCRIPTION,
          mainEntity: {
            "@type": "Organization",
            name: "FinFlow Track",
            url: "https://www.finflowtrack.com/",
            description:
              "Cloud accounting and financial management software for owner-led service businesses and small product sellers.",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Kigali",
              addressCountry: "RW",
            },
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "FinFlow Track",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          url: "https://www.finflowtrack.com/",
          description: PAGE_DESCRIPTION,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            description: "A Free plan is available. Paid plans and feature limits are listed on the pricing page.",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }),
      },
    ],
  }),
});
