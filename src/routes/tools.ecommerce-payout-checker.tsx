import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Calculator, Download, RotateCcw } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { calculateEcommercePayout } from "@/lib/ecommerce-payout-calculator";

const SITE_URL = "https://www.finflowtrack.com";
const PAGE_URL = `${SITE_URL}/tools/ecommerce-payout-checker`;

export const Route = createFileRoute("/tools/ecommerce-payout-checker")({
  component: EcommercePayoutCheckerPage,
  head: () => ({
    meta: [
      { title: "Free Ecommerce Payout Checker | FinFlow Track" },
      {
        name: "description",
        content:
          "Estimate an online-store payout from sales, discounts, refunds, fees and reserves. Compare it with your bank deposit using this free, browser-based checker.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Free Ecommerce Payout Checker" },
      {
        property: "og:description",
        content:
          "Break a marketplace settlement into sales, credits, refunds, fees and deductions, then compare the expected payout with your bank deposit.",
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
          name: "FinFlow Track Ecommerce Payout Checker",
          url: PAGE_URL,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description:
            "A browser-based educational calculator for estimating a marketplace or online-store payout from manually entered settlement figures.",
        }),
      },
    ],
  }),
});

type AmountKey =
  | "grossSales"
  | "shippingCollected"
  | "discounts"
  | "refunds"
  | "marketplaceFees"
  | "paymentProcessingFees"
  | "shippingAndFulfillmentCharges"
  | "taxWithheld"
  | "reservesWithheld"
  | "otherDeductions"
  | "otherCredits"
  | "actualDeposit";

type AmountState = Record<AmountKey, string>;

const EMPTY_VALUES: AmountState = {
  grossSales: "",
  shippingCollected: "",
  discounts: "",
  refunds: "",
  marketplaceFees: "",
  paymentProcessingFees: "",
  shippingAndFulfillmentCharges: "",
  taxWithheld: "",
  reservesWithheld: "",
  otherDeductions: "",
  otherCredits: "",
  actualDeposit: "",
};

const FIELDS: {
  key: AmountKey;
  label: string;
  hint: string;
  required?: boolean;
  group: "credits" | "deductions" | "actual";
}[] = [
  {
    key: "grossSales",
    label: "Gross sales",
    hint: "Use the sales total from the settlement report, before the deductions listed below.",
    required: true,
    group: "credits",
  },
  {
    key: "shippingCollected",
    label: "Shipping collected",
    hint: "Shipping amounts paid by customers, if they are not already included in gross sales.",
    group: "credits",
  },
  {
    key: "otherCredits",
    label: "Other credits or reimbursements",
    hint: "Positive adjustments added to this settlement.",
    group: "credits",
  },
  {
    key: "discounts",
    label: "Discounts and promotions",
    hint: "Discounts deducted from the gross sales figure.",
    group: "deductions",
  },
  {
    key: "refunds",
    label: "Refunds and returns",
    hint: "Customer refunds included in this settlement period.",
    group: "deductions",
  },
  {
    key: "marketplaceFees",
    label: "Marketplace fees",
    hint: "Commissions, listing fees or other marketplace charges.",
    group: "deductions",
  },
  {
    key: "paymentProcessingFees",
    label: "Payment processing fees",
    hint: "Card or payment-provider charges shown on the statement.",
    group: "deductions",
  },
  {
    key: "shippingAndFulfillmentCharges",
    label: "Shipping and fulfillment charges",
    hint: "Labels, fulfillment or delivery costs deducted from the payout.",
    group: "deductions",
  },
  {
    key: "taxWithheld",
    label: "Tax withheld from this settlement",
    hint: "Only enter an amount if the statement shows it as a payout deduction. Do not subtract it twice.",
    group: "deductions",
  },
  {
    key: "reservesWithheld",
    label: "Reserves or holds",
    hint: "Funds temporarily withheld by the marketplace or payment provider.",
    group: "deductions",
  },
  {
    key: "otherDeductions",
    label: "Other deductions or adjustments",
    hint: "Other amounts subtracted from this payout.",
    group: "deductions",
  },
  {
    key: "actualDeposit",
    label: "Actual bank deposit",
    hint: "Optional: the amount that reached your bank account.",
    group: "actual",
  },
];

function money(value: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function AmountInput({
  label,
  value,
  onChange,
  hint,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint: string;
  required?: boolean;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <label htmlFor={id} className="block min-w-0 space-y-1.5">
      <span className="text-sm font-medium">
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <input
        id={id}
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="0.00"
        aria-required={required || undefined}
        className="w-full min-w-0 rounded-lg border bg-background px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <span className="block text-xs leading-5 text-muted-foreground">{hint}</span>
    </label>
  );
}

function ResultCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-2xl font-semibold tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

function EcommercePayoutCheckerPage() {
  const [currency, setCurrency] = useState("USD");
  const [values, setValues] = useState<AmountState>(EMPTY_VALUES);

  const parsed = useMemo(() => {
    const numeric = Object.fromEntries(
      FIELDS.map(({ key }) => [key, values[key].trim() === "" ? null : Number(values[key])]),
    ) as Record<AmountKey, number | null>;

    const invalidKey = FIELDS.find(({ key }) => {
      const value = numeric[key];
      return value !== null && (!Number.isFinite(value) || value < 0);
    })?.key;

    if (!values.grossSales.trim() || invalidKey) {
      return { result: null, invalidKey };
    }

    const result = calculateEcommercePayout({
      grossSales: numeric.grossSales ?? 0,
      shippingCollected: numeric.shippingCollected ?? 0,
      discounts: numeric.discounts ?? 0,
      refunds: numeric.refunds ?? 0,
      marketplaceFees: numeric.marketplaceFees ?? 0,
      paymentProcessingFees: numeric.paymentProcessingFees ?? 0,
      shippingAndFulfillmentCharges: numeric.shippingAndFulfillmentCharges ?? 0,
      taxWithheld: numeric.taxWithheld ?? 0,
      reservesWithheld: numeric.reservesWithheld ?? 0,
      otherDeductions: numeric.otherDeductions ?? 0,
      otherCredits: numeric.otherCredits ?? 0,
      actualDeposit: numeric.actualDeposit,
    });

    return { result, invalidKey: null };
  }, [values]);

  const update = (key: AmountKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const loadExample = () => {
    setValues({
      grossSales: "1200.00",
      shippingCollected: "25.00",
      discounts: "60.00",
      refunds: "40.00",
      marketplaceFees: "35.00",
      paymentProcessingFees: "22.00",
      shippingAndFulfillmentCharges: "18.00",
      taxWithheld: "20.00",
      reservesWithheld: "10.00",
      otherDeductions: "15.00",
      otherCredits: "5.00",
      actualDeposit: "1000.00",
    });
  };

  const reset = () => setValues(EMPTY_VALUES);

  const downloadCsv = () => {
    if (!parsed.result) return;
    const { result } = parsed;
    const rows = [
      ["Ecommerce payout check", ""],
      ["Currency", currency],
      ["Gross sales", values.grossSales],
      ["Shipping collected", values.shippingCollected],
      ["Other credits or reimbursements", values.otherCredits],
      ["Discounts and promotions", values.discounts],
      ["Refunds and returns", values.refunds],
      ["Marketplace fees", values.marketplaceFees],
      ["Payment processing fees", values.paymentProcessingFees],
      ["Shipping and fulfillment charges", values.shippingAndFulfillmentCharges],
      ["Tax withheld from settlement", values.taxWithheld],
      ["Reserves or holds", values.reservesWithheld],
      ["Other deductions", values.otherDeductions],
      ["Expected payout", result.expectedPayout.toFixed(2)],
      ["Actual bank deposit", result.actualDeposit?.toFixed(2) ?? ""],
      ["Actual minus expected", result.variance?.toFixed(2) ?? ""],
      [
        "Note",
        "Illustrative calculation only. Confirm every amount against the original settlement and bank statement.",
      ],
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ecommerce-payout-check.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const result = parsed.result;
  const variance = result?.variance;
  const isMatched = variance !== null && variance !== undefined && Math.abs(variance) <= 0.01;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span>Tools</span>
          <span className="mx-2">/</span>
          <span className="text-foreground">Ecommerce payout checker</span>
        </nav>

        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
            <Calculator className="h-4 w-4" />
            Free small-business finance tool
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ecommerce Payout Reconciliation Checker
          </h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Estimate what an online-store or marketplace settlement should pay out after discounts,
            refunds, fees, reserves and other adjustments. Compare that estimate with the deposit
            shown on your bank statement.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            No account or file upload required. Your figures are calculated in this browser and are
            not sent to FinFlow Track.
          </p>
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
          <section
            className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7"
            aria-labelledby="inputs-heading"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="inputs-heading" className="text-xl font-semibold">
                  Enter one settlement
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Use figures from the same settlement statement and currency.
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="h-4 w-4" /> Clear
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium">
                Currency
                <select
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2.5 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {["USD", "EUR", "GBP", "CAD", "AUD", "RWF", "KES", "NGN", "ZAR", "CHF"].map(
                    (code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={loadExample}
                  className="w-full rounded-lg border px-3 py-2.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Load illustrative example
                </button>
              </div>
            </div>

            <div className="mt-7">
              <h3 className="font-semibold">Amounts added to the payout</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {FIELDS.filter((field) => field.group === "credits").map((field) => (
                  <AmountInput
                    key={field.key}
                    label={field.label}
                    hint={field.hint}
                    required={field.required}
                    value={values[field.key]}
                    onChange={(value) => update(field.key, value)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-7 border-t pt-6">
              <h3 className="font-semibold">Amounts deducted from the payout</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {FIELDS.filter((field) => field.group === "deductions").map((field) => (
                  <AmountInput
                    key={field.key}
                    label={field.label}
                    hint={field.hint}
                    value={values[field.key]}
                    onChange={(value) => update(field.key, value)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-7 border-t pt-6">
              <h3 className="font-semibold">Compare with your bank</h3>
              <div className="mt-4 max-w-sm">
                {FIELDS.filter((field) => field.group === "actual").map((field) => (
                  <AmountInput
                    key={field.key}
                    label={field.label}
                    hint={field.hint}
                    value={values[field.key]}
                    onChange={(value) => update(field.key, value)}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5" aria-live="polite" aria-labelledby="results-heading">
            <div>
              <h2 id="results-heading" className="text-xl font-semibold">
                Payout summary
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Calculated from the figures above.
              </p>
            </div>

            {!result ? (
              <div
                role="status"
                className="rounded-xl border bg-muted/30 p-5 text-sm text-muted-foreground"
              >
                {parsed.invalidKey
                  ? "Enter valid, non-negative amounts. Leave fields blank when they do not apply."
                  : "Enter gross sales to calculate an estimated payout."}
              </div>
            ) : (
              <>
                <div className="rounded-2xl border bg-card p-5 sm:p-6">
                  <p className="text-sm text-muted-foreground">Estimated payout</p>
                  <p className="mt-2 break-words text-3xl font-bold tabular-nums">
                    {money(result.expectedPayout, currency)}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Credits {money(result.totalCredits, currency)} less deductions{" "}
                    {money(result.totalDeductions, currency)}, applied to gross sales.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <ResultCard
                    label="Actual bank deposit"
                    value={
                      result.actualDeposit === null
                        ? "Not entered"
                        : money(result.actualDeposit, currency)
                    }
                  />
                  <ResultCard
                    label="Actual minus estimated payout"
                    value={
                      result.variance === null ? "Not available" : money(result.variance, currency)
                    }
                    note={
                      result.variance === null
                        ? "Enter the bank deposit to compare."
                        : result.variance === 0
                          ? "The two amounts match."
                          : result.variance > 0
                            ? "The bank deposit is higher than this estimate."
                            : "The bank deposit is lower than this estimate."
                    }
                  />
                </div>

                {result.variance !== null && (
                  <div
                    className={
                      (isMatched
                        ? "border-emerald-600/30 bg-emerald-600/5"
                        : "border-amber-600/30 bg-amber-600/5") + " rounded-xl border p-4 text-sm"
                    }
                  >
                    <strong>
                      {isMatched ? "Amounts match within one cent." : "Review the difference."}
                    </strong>
                    <p className="mt-1 text-muted-foreground">
                      Check settlement dates, fees, refunds, reserves, tax withheld, exchange rates
                      and other adjustments against the provider statement.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={downloadCsv}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Download className="h-4 w-4" /> Download this check as CSV
                </button>
              </>
            )}
          </section>
        </div>

        <section className="mt-12 grid gap-8 border-t pt-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold">How to use this checker</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-muted-foreground">
              <li>Open one marketplace or payment-provider settlement statement.</li>
              <li>
                Enter the gross sales and shipping amounts using the statement's own definitions.
              </li>
              <li>
                Enter discounts, refunds, platform fees, payment fees, reserves and other deductions
                once each.
              </li>
              <li>Enter the bank deposit to compare it with the estimate.</li>
              <li>Investigate any difference before treating the settlement as reconciled.</li>
            </ol>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">What the result does—and does not—mean</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              The checker adds and subtracts the amounts you enter. It does not identify missing
              transactions, decide accounting classifications, calculate tax, connect to Shopify or
              another marketplace, or create accounting entries. The settlement report and bank
              statement remain the records to verify.
            </p>
            <p className="mt-3 leading-7 text-muted-foreground">
              If the provider already excludes an amount from gross sales, do not enter it again as
              a deduction. In particular, include tax withheld only when the statement shows it as a
              payout deduction and your gross figure includes it.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border bg-muted/30 p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Learn the bookkeeping behind the payout</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            A bank deposit is not always the same as sales for the period. Online sellers need to
            keep order totals, discounts, refunds, marketplace charges, inventory costs and
            settlement deposits understandable. Read our guides on{" "}
            <Link
              to="/blog/$slug"
              params={{ slug: "how-to-record-daily-sales-small-business" }}
              className="font-medium text-primary underline underline-offset-4"
            >
              recording daily sales
            </Link>{" "}
            and{" "}
            <Link
              to="/blog/$slug"
              params={{ slug: "track-product-sales-in-excel" }}
              className="font-medium text-primary underline underline-offset-4"
            >
              tracking product sales in a spreadsheet
            </Link>
            .
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            FinFlow Track can help businesses record sales, expenses and inventory-related activity
            within the capabilities and plan limits shown on its current features page. It does not
            automatically import marketplace orders or reconcile provider payouts.
          </p>
          <Link
            to="/features"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Review FinFlow Track features <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <section className="mt-10 border-t pt-8">
          <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
          <div className="mt-5 divide-y">
            <div className="py-4">
              <h3 className="font-semibold">Why is my marketplace payout lower than my sales?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                A settlement may subtract discounts, refunds, platform commissions, payment fees,
                shipping charges, reserves or other adjustments before the bank transfer.
              </p>
            </div>
            <div className="py-4">
              <h3 className="font-semibold">Should I record the bank deposit as my gross sales?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                A bank deposit is the net cash transferred for a settlement. Keep the sales and
                deduction details from the provider report so that fees and refunds are not hidden
                inside one deposit amount. The correct accounting entries depend on your method and
                local requirements.
              </p>
            </div>
            <div className="py-4">
              <h3 className="font-semibold">Does this tool connect to Amazon, Etsy or Shopify?</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                No. It is a manual calculator. Enter the totals from one provider statement; no
                account connection or file upload is used.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-8 text-xs leading-5 text-muted-foreground">
          Educational calculation only, not accounting, tax, legal or financial advice. Results
          depend on the figures and definitions in your settlement statement. Review unusual
          adjustments and accounting classifications with a qualified professional.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
