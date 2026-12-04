import { useState } from "react";
import { Link } from "@tanstack/react-router";

const CHRISTMAS_PROMO_CODE = "CHRISTMAS90";

export function ChristmasOfferBanner() {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copyPromoCode() {
    try {
      await navigator.clipboard.writeText(CHRISTMAS_PROMO_CODE);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <section
      aria-labelledby="christmas-offer-title"
      className="border-y border-emerald-800/20 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-6 py-10 text-center md:flex-row md:justify-between md:text-left">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
            FinFlow Christmas 2026 · Limited-time offer
          </p>
          <h2
            id="christmas-offer-title"
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Get 90% off your first 3 months.
          </h2>
          <p className="mt-3 text-sm leading-6 text-emerald-50 sm:text-base">
            New customers and existing Free-plan customers can use the code below for 90% off
            monthly Pro or Business for the first three billing cycles. Regular plan pricing applies
            afterward. Offer ends January 5, 2027.
          </p>
          <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
            <div className="rounded-lg border border-dashed border-amber-300/70 bg-emerald-950/70 px-5 py-3">
              <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Promo code
              </span>
              <code className="select-all text-lg font-extrabold tracking-widest text-amber-300">
                {CHRISTMAS_PROMO_CODE}
              </code>
            </div>
            <button
              type="button"
              onClick={copyPromoCode}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-amber-300 px-5 py-2.5 font-semibold text-amber-200 transition-colors hover:bg-amber-300 hover:text-emerald-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950"
            >
              {copyStatus === "copied" ? "Code copied!" : "Copy discount code"}
            </button>
          </div>
          <p className="mt-2 text-sm text-emerald-100" aria-live="polite">
            {copyStatus === "copied"
              ? "CHRISTMAS90 copied. Paste it into the discount-code field at checkout."
              : copyStatus === "error"
                ? "Copy was blocked by your browser. Select CHRISTMAS90 above and copy it manually."
                : "Copy the code and paste it into the discount-code field during checkout."}
          </p>
        </div>
        <Link
          to="/pricing"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-amber-300 px-6 py-3 font-semibold text-emerald-950 transition-colors hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950"
        >
          View plans
        </Link>
      </div>
    </section>
  );
}
