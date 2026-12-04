import { Link } from "@tanstack/react-router";

export function ChristmasOfferBanner() {
  return (
    <section
      aria-labelledby="christmas-offer-title"
      className="border-y border-emerald-800/20 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-6 py-10 text-center md:flex-row md:justify-between md:text-left">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
            FinFlow Christmas 2026 · CODE CHRISTMAS90
          </p>
          <h2
            id="christmas-offer-title"
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Get 90% off your first 3 months.
          </h2>
          <p className="mt-3 text-sm leading-6 text-emerald-50 sm:text-base">
            New customers and existing Free-plan customers can upgrade to monthly Pro for
            $1.90/month or Business for $4.90/month for the first three billing cycles. Regular plan
            pricing applies afterward. Offer ends January 5, 2027.
          </p>
        </div>
        <Link
          to="/pricing"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-amber-300 px-6 py-3 font-semibold text-emerald-950 transition-colors hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950"
        >
          View Christmas offer
        </Link>
      </div>
    </section>
  );
}
