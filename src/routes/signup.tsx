import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Receipt,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { trackEvent } from "@/lib/analytics";

const SITE_URL = "https://www.finflowtrack.com";
const PAGE_URL = `${SITE_URL}/signup`;

const searchSchema = z.object({
  plan: z.enum(["free", "starter", "pro", "business", "enterprise"]).optional(),
});

export const Route = createFileRoute("/signup")({
  validateSearch: searchSchema,
  component: SignupLandingPage,
  head: () => ({
    meta: [
      { title: "Create a Free Small Business Accounting Account | FinFlow Track" },
      {
        name: "description",
        content:
          "Create a FinFlow Track account to organize business invoices, expenses, customer records and basic financial reports. Start on the Free plan with no credit card.",
      },
      { name: "robots", content: "index, follow" },
      {
        property: "og:title",
        content: "Create a Free Small Business Accounting Account | FinFlow Track",
      },
      {
        property: "og:description",
        content:
          "Organize invoices, expenses, customers and basic financial reports in one business workspace. Start on the Free plan.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Create a Free Small Business Accounting Account",
          url: PAGE_URL,
          description:
            "Create a FinFlow Track account to organize invoices, expenses, customer records and basic financial reports.",
          isPartOf: {
            "@type": "WebSite",
            name: "FinFlow Track",
            url: SITE_URL,
          },
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Sign up", item: PAGE_URL },
            ],
          },
        }),
      },
    ],
  }),
});

const benefits = [
  {
    icon: FileText,
    title: "Create and share invoices",
    description:
      "Prepare customer invoices and keep the details connected to your business records.",
  },
  {
    icon: Receipt,
    title: "Record business expenses",
    description: "Keep business spending organized so you can review the costs you have entered.",
  },
  {
    icon: Users,
    title: "Manage customer records",
    description:
      "Keep customer information available alongside the invoices and payments associated with them.",
  },
  {
    icon: BarChart3,
    title: "Review basic reports",
    description:
      "Use the financial information you record to review the basic reports included in your plan.",
  },
];

function SignupLandingPage() {
  const { plan } = Route.useSearch();
  const selectedPlan = plan ?? "free";
  const selectedPlanLabel =
    selectedPlan === "pro"
      ? "Professional"
      : selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1);
  const signupCtaLabel =
    selectedPlan === "free" ? "Continue to free signup" : `Continue with ${selectedPlanLabel} plan`;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b bg-gradient-subtle">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)] lg:items-center lg:gap-16 lg:py-24">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
                <Link to="/" className="hover:text-foreground">
                  Home
                </Link>
                <span className="mx-2">/</span>
                <span className="text-foreground">Create your account</span>
              </nav>
              <span className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm font-medium text-primary">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Free plan available · No credit card needed
              </span>
              <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Start organizing your business finances
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                Create a FinFlow Track account to manage invoices, record expenses, keep customer
                information together, and review basic financial reports in one workspace.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/auth"
                  search={{ mode: "signup", plan: selectedPlan }}
                  onClick={() =>
                    trackEvent("signup_landing_cta_clicked", {
                      plan: selectedPlan,
                      placement: "hero",
                    })
                  }
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {signupCtaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border bg-background px-6 py-3 font-semibold hover:bg-muted"
                >
                  Compare plans
                </Link>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Review plan features and limits before choosing. You can also explore the product
                before creating an account.
              </p>
            </div>

            <div className="mt-12 rounded-2xl border bg-card p-6 shadow-sm lg:mt-0 lg:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-semibold">A practical place to begin</h2>
                  <p className="text-sm text-muted-foreground">
                    Start with the everyday essentials
                  </p>
                </div>
              </div>
              <ul className="mt-6 space-y-4">
                {[
                  "Set up your business workspace",
                  "Add a customer or client",
                  "Create and share an invoice",
                  "Record expenses and payments",
                  "Review your basic financial reports",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t pt-5 text-sm leading-6 text-muted-foreground">
                Start with the tasks your business needs today. Check the{" "}
                <Link
                  to="/features"
                  className="font-medium text-primary underline underline-offset-4"
                >
                  features page
                </Link>{" "}
                for plan-specific details.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold tracking-tight">
              What can you manage with FinFlow Track?
            </h2>
            <p className="mt-4 text-muted-foreground leading-7">
              FinFlow Track brings core financial tasks into one place for freelancers, consultants,
              service businesses and small teams. The Free plan includes the essential tools below;
              availability of advanced features depends on the plan you choose.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="rounded-2xl border bg-card p-6">
                <benefit.icon className="h-7 w-7 text-primary" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold">{benefit.title}</h3>
                <p className="mt-2 leading-7 text-muted-foreground">{benefit.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y bg-muted/30">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:py-20">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                A useful starting point for small businesses
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">
                If your current process relies on notebooks or scattered spreadsheets, a shared
                workspace can make it easier to keep invoices, expenses and customer records
                organized. FinFlow Track is designed for businesses that want a clearer view of the
                information they record without starting with a complex accounting setup.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Know what is included before you start
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">
                The Free plan is available at no charge and does not require a credit card to create
                an account. Paid plans add further capabilities, including advanced reporting and
                AI-assisted bookkeeping. Compare the current plan details on the pricing page so you
                can choose based on your workflow.
              </p>
              <Link
                to="/pricing"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4"
              >
                See plans and features
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="text-3xl font-bold tracking-tight">Questions about creating an account</h2>
          <div className="mt-8 divide-y rounded-2xl border">
            <div className="p-6">
              <h3 className="font-semibold">Is there a free plan?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                Yes. FinFlow Track offers a Free plan for core accounting tasks, including invoice
                creation, expense tracking, customer management and basic reports. See the pricing
                page for the current limits and paid-plan differences.
              </p>
            </div>
            <div className="p-6">
              <h3 className="font-semibold">Do I need a credit card to create a free account?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                No. A credit card is not required to create an account on the Free plan.
              </p>
            </div>
            <div className="p-6">
              <h3 className="font-semibold">Can I use FinFlow Track for invoices and expenses?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                Yes. The Free plan includes invoice creation and expense tracking. You can also
                manage customer records and review basic reports.
              </p>
            </div>
            <div className="p-6">
              <h3 className="font-semibold">Where can I check which features are paid?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                The{" "}
                <Link
                  to="/pricing"
                  className="font-medium text-primary underline underline-offset-4"
                >
                  pricing page
                </Link>{" "}
                compares the plans and their limits. Some advanced capabilities are only available
                on paid plans.
              </p>
            </div>
          </div>
          <div className="mt-10 rounded-2xl border bg-card p-8 text-center">
            <h2 className="text-2xl font-bold">Ready to organize your business finances?</h2>
            <p className="mx-auto mt-3 max-w-2xl leading-7 text-muted-foreground">
              Create your account and start with the Free plan. No credit card is needed.
            </p>
            <Link
              to="/auth"
              search={{ mode: "signup", plan: selectedPlan }}
              onClick={() =>
                trackEvent("signup_landing_cta_clicked", {
                  plan: selectedPlan,
                  placement: "bottom",
                })
              }
              className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground"
            >
              {selectedPlan === "free"
                ? "Create your free account"
                : `Continue with ${selectedPlanLabel}`}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
