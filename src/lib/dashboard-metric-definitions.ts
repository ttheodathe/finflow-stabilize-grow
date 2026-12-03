/**
 * Plain-language definitions for dashboard KPIs.
 *
 * These are all-time snapshots, not a user-selected reporting period.
 * The dashboard header separately discloses that mixed-currency amounts are
 * translated using the current live FX rates, so historical converted values
 * can move when those rates change.
 */
export const dashboardMetricDescriptions = {
  "Invoiced revenue": "All non-draft, non-void invoices recorded to date.",
  "Payments received": "Payments recorded through today; all-time total.",
  Expenses: "Expenses recorded to date; all-time total.",
  "Invoiced less expenses":
    "Invoiced revenue minus recorded expenses; not cash profit or a full net-income calculation.",
  "Cash balance": "Current balances across active bank accounts.",
  Outstanding: "Remaining open invoice balances as of today, after payments and issued credits.",
  "Overdue invoices": "Open invoice balances past their due dates as of today.",
} as const;
