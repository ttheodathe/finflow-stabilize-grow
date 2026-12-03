import { createFileRoute, Link } from "@tanstack/react-router";
import { GatedNavButton } from "@/components/gated-nav-button";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  DollarSign,
  Receipt,
  TrendingUp,
  FileText,
  Wallet,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  UserPlus,
  FileSpreadsheet,
  Briefcase,
  Users,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useDefaultCurrency } from "@/hooks/use-currency";
import { formatCurrency, getCurrencySymbol } from "@/lib/currencies";
import { useFxRates } from "@/hooks/use-fx";
import { convert } from "@/lib/fx";
import { useActiveCompanyId } from "@/hooks/useActiveCompanyId";
import { GettingStartedChecklist } from "@/components/dashboard/GettingStartedChecklist";
import { localDateKey } from "@/lib/business-book";
import { dashboardMetricDescriptions } from "@/lib/dashboard-metric-definitions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Finflow Track" }] }),
  component: Dashboard,
});

type Inv = {
  id: string;
  total: number;
  status: string;
  issue_date: string;
  due_date: string | null;
  invoice_number: string;
  created_at: string;
  customer_id: string | null;
  currency: string;
};
type Exp = {
  id: string;
  amount: number;
  expense_date: string;
  vendor: string | null;
  category: string | null;
  created_at: string;
  currency: string;
};
type BankAcct = { id: string; current_balance: number; currency: string; is_active: boolean };
type Payment = { payment_date: string; amount: number; currency: string };
type Receivable = { balance: number; currency: string; days_overdue: number };

function monthBuckets(months = 6) {
  const out: { key: string; label: string; revenue: number; expenses: number }[] = [];
  const d = new Date();
  d.setDate(1);
  for (let i = months - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({
      key: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`,
      label: x.toLocaleString("en", { month: "short" }),
      revenue: 0,
      expenses: 0,
    });
  }
  return out;
}

function Dashboard() {
  const currency = useDefaultCurrency();
  const currencySymbol = getCurrencySymbol(currency);
  const { rates, loading: fxLoading, ts: fxTs } = useFxRates("USD");
  const fmt = (n: number) => formatCurrency(n, currency, { maximumFractionDigits: 0 });
  const conv = useCallback(
    (amount: number, from: string) => convert(amount, from || currency, currency, rates),
    [rates, currency],
  );
  const companyId = useActiveCompanyId();
  const [invoices, setInvoices] = useState<Inv[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [receivables, setReceivables] = useState<Receivable[]>([]);
  const [expenses, setExpenses] = useState<Exp[]>([]);
  const [customers, setCustomers] = useState<{ id: string; name: string }[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAcct[]>([]);
  const [loading, setLoading] = useState(true);
  // Fix (E-E-A-T audit): previously a failed fetch (network error, RLS
  // hiccup, transient outage) silently fell back to `data ?? []`, which
  // is indistinguishable from a genuinely empty company — a real customer
  // could see the "let's get your books started" empty state and think
  // their financial data had disappeared. loadError/reloadKey let us tell
  // "failed" apart from "actually empty" and offer a retry instead.
  const [loadError, setLoadError] = useState(false);
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Wait until we know which company is active, and reset stale
    // data from the previous company the moment the switch happens.
    if (!companyId) return;
    setLoading(true);
    setLoadError(false);
    setInvoices([]);
    setPayments([]);
    setReceivables([]);
    setExpenses([]);
    setCustomers([]);
    setBankAccounts([]);

    let cancelled = false;
    (async () => {
      const asOf = localDateKey();
      const [i, p, r, e, c, b] = await Promise.all([
        supabase
          .from("invoices")
          .select("*")
          .eq("company_id", companyId)
          .order("created_at", { ascending: false }),
        (supabase as any)
          .from("payments")
          .select("payment_date,amount,currency")
          .eq("company_id", companyId)
          .lte("payment_date", asOf),
        (supabase as any).rpc("invoice_receivable_balances", {
          _company_id: companyId,
          _as_of: asOf,
        }),
        supabase
          .from("expenses")
          .select("*")
          .eq("company_id", companyId)
          .order("created_at", { ascending: false }),
        supabase.from("customers").select("id,name").eq("company_id", companyId),
        (supabase as any)
          .from("bank_accounts")
          .select("id,current_balance,currency,is_active")
          .eq("company_id", companyId)
          .eq("is_active", true),
      ]);
      if (cancelled) return;
      const anyFailed = Boolean(i.error || p.error || r.error || e.error || c.error || b.error);
      if (anyFailed) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      setInvoices((i.data ?? []) as Inv[]);
      setPayments((p.data ?? []) as Payment[]);
      setReceivables((r.data ?? []) as Receivable[]);
      setExpenses((e.data ?? []) as Exp[]);
      setCustomers((c.data ?? []) as { id: string; name: string }[]);
      setBankAccounts((b.data ?? []) as BankAcct[]);
      setLoadedAt(Date.now());
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [companyId, reloadKey]);

  const stats = useMemo(() => {
    const excluded = new Set(["draft", "void", "voided", "cancelled", "canceled"]);
    const revenue = invoices
      .filter((i) => !excluded.has(i.status.toLowerCase()))
      .reduce((sum, i) => sum + conv(Number(i.total), i.currency), 0);
    const received = payments.reduce((sum, p) => sum + conv(Number(p.amount), p.currency), 0);
    const exp = expenses.reduce((sum, x) => sum + conv(Number(x.amount), x.currency), 0);
    const outstanding = receivables.reduce(
      (sum, r) => sum + conv(Number(r.balance), r.currency),
      0,
    );
    const overdue = receivables
      .filter((r) => Number(r.days_overdue) > 0)
      .reduce((sum, r) => sum + conv(Number(r.balance), r.currency), 0);
    const cash = bankAccounts.reduce(
      (sum, a) => sum + conv(Number(a.current_balance), a.currency),
      0,
    );
    return { revenue, received, expenses: exp, profit: revenue - exp, cash, outstanding, overdue };
  }, [invoices, payments, receivables, expenses, bankAccounts, conv]);

  const trend = useMemo(() => {
    const b = monthBuckets(6);
    const idx = new Map(b.map((x, i) => [x.key, i]));
    const excluded = new Set(["draft", "void", "voided", "cancelled", "canceled"]);
    for (const i of invoices) {
      if (excluded.has(i.status.toLowerCase())) continue;
      const k = i.issue_date.slice(0, 7);
      const j = idx.get(k);
      if (j !== undefined) b[j].revenue += conv(Number(i.total), i.currency);
    }
    for (const e of expenses) {
      const k = e.expense_date.slice(0, 7);
      const j = idx.get(k);
      if (j !== undefined) b[j].expenses += conv(Number(e.amount), e.currency);
    }
    return b.map((x) => ({ ...x, cashflow: x.revenue - x.expenses }));
  }, [invoices, expenses, conv]);

  // Real month-over-month deltas, derived from the same trend buckets shown in the chart
  // (not from live `stats`, which is all-time — this compares the two most recent months).
  const deltas = useMemo(() => {
    const n = trend.length;
    const thisMonth = trend[n - 1];
    const lastMonth = trend[n - 2];
    if (!thisMonth || !lastMonth) return { revenue: null, expenses: null, profit: null };
    // Fix (screenshot-confirmed bug): guarding only prev === 0 let a
    // near-zero prior month (a few cents of rounding, a stray test
    // transaction) through, producing mathematically "correct" but
    // meaningless deltas like +21,890% — which reads as broken, not
    // impressive. Treat any baseline under 1 currency unit as "no
    // meaningful comparison" the same way an exact zero already was.
    const pct = (cur: number, prev: number) =>
      Math.abs(prev) < 1 ? null : ((cur - prev) / Math.abs(prev)) * 100;
    const thisProfit = thisMonth.revenue - thisMonth.expenses;
    const lastProfit = lastMonth.revenue - lastMonth.expenses;
    return {
      revenue: {
        pct: pct(thisMonth.revenue, lastMonth.revenue),
        up: thisMonth.revenue >= lastMonth.revenue,
      },
      expenses: {
        pct: pct(thisMonth.expenses, lastMonth.expenses),
        up: thisMonth.expenses <= lastMonth.expenses,
      },
      profit: { pct: pct(thisProfit, lastProfit), up: thisProfit >= lastProfit },
    };
  }, [trend]);

  function deltaLabel(d: { pct: number | null; up: boolean } | null) {
    if (!d || d.pct === null) return "";
    return `${d.pct >= 0 ? "+" : ""}${d.pct.toFixed(1)}%`;
  }

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c.name])), [customers]);

  const kpis = [
    {
      label: "Invoiced revenue",
      description: dashboardMetricDescriptions["Invoiced revenue"],
      value: stats.revenue,
      icon: DollarSign,
      delta: deltaLabel(deltas.revenue),
      up: deltas.revenue?.up ?? true,
      tone: "text-emerald-600",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Payments received",
      description: dashboardMetricDescriptions["Payments received"],
      value: stats.received,
      icon: DollarSign,
      delta: "",
      up: true,
      tone: "text-emerald-600",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Expenses",
      description: dashboardMetricDescriptions.Expenses,
      value: stats.expenses,
      icon: Receipt,
      delta: deltaLabel(deltas.expenses),
      up: deltas.expenses?.up ?? true,
      tone: "text-amber-600",
      bg: "bg-amber-500/10",
    },
    {
      label: "Invoiced less expenses",
      description: dashboardMetricDescriptions["Invoiced less expenses"],
      value: stats.profit,
      icon: TrendingUp,
      delta: deltaLabel(deltas.profit),
      up: deltas.profit?.up ?? true,
      tone: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Cash balance",
      description: dashboardMetricDescriptions["Cash balance"],
      value: stats.cash,
      icon: Wallet,
      delta: "",
      up: true,
      tone: "text-violet-600",
      bg: "bg-violet-500/10",
    },
    {
      label: "Outstanding",
      description: dashboardMetricDescriptions.Outstanding,
      value: stats.outstanding,
      icon: FileText,
      delta: "",
      up: true,
      tone: "text-blue-600",
      bg: "bg-blue-500/10",
    },
    {
      label: "Overdue invoices",
      description: dashboardMetricDescriptions["Overdue invoices"],
      value: stats.overdue,
      icon: AlertTriangle,
      delta: "",
      up: false,
      tone: "text-rose-600",
      bg: "bg-rose-500/10",
    },
  ];

  const quickActions = [
    { label: "New invoice", to: "/invoices", icon: FileText },
    { label: "Add customer", to: "/customers", icon: UserPlus },
    { label: "Record expense", to: "/expenses", icon: Plus },
    { label: "Create bill", to: "/purchases/bills", icon: FileSpreadsheet },
    { label: "Add employee", to: "/hr/employees", icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground">
            Here's how your business is performing today.{" "}
            <span className="text-xs">
              All figures shown in <span className="font-medium">{currency}</span> at{" "}
              {fxLoading
                ? "loading FX rates."
                : fxTs
                  ? `live FX rates as of ${new Date(fxTs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`
                  : "live FX rates."}
              {loadedAt && !loadError && (
                <>
                  {" "}
                  Data as of{" "}
                  {new Date(loadedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  .
                </>
              )}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((a) => (
            <GatedNavButton
              key={a.label}
              to={a.to}
              label={a.label}
              icon={a.icon}
              variant="outline"
              size="sm"
              className="gap-1.5"
            />
          ))}
        </div>
      </div>

      <GettingStartedChecklist />

      {/* Error state: a failed fetch must never be mistaken for "no data" —
          that's the difference between "temporary problem, try again" and
          incorrectly telling a real customer their financial records are
          gone. Checked before the empty-state branch below. */}
      {!loading && loadError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <h2 className="text-lg font-semibold">Couldn't load your dashboard</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            This is likely a temporary connection issue — your data is safe. Try again in a moment.
          </p>
          <div className="mt-6">
            <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      {/* First-run empty state vs. real dashboard — both gated behind
          !loadError. On a failed fetch we render only the error banner
          above and stop here, instead of also rendering a KPI grid full
          of zeros underneath it. */}
      {!loading && !loadError ? (
        invoices.length === 0 && expenses.length === 0 && bankAccounts.length === 0 ? (
          <div className="rounded-xl border bg-card p-10 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Let's get your books started</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Your dashboard will fill in with revenue, expenses, and cash flow as soon as you
              record your first invoice or expense.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {quickActions.map((a) => (
                <GatedNavButton
                  key={a.label}
                  to={a.to}
                  label={a.label}
                  icon={a.icon}
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* KPI grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {kpis.map((k) => (
                <div
                  key={k.label}
                  className="group relative overflow-hidden rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-hero opacity-70 transition-opacity group-hover:opacity-100" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {k.label}
                    </span>
                    <div className={`h-7 w-7 rounded-md flex items-center justify-center ${k.bg}`}>
                      <k.icon className={`h-3.5 w-3.5 ${k.tone}`} />
                    </div>
                  </div>
                  <div className="mt-2 text-2xl font-bold">{loading ? "—" : fmt(k.value)}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{k.description}</p>
                  {k.delta && (
                    <div
                      className={`mt-1 inline-flex items-center gap-1 text-xs ${k.up ? "text-emerald-600" : "text-rose-600"}`}
                    >
                      {k.up ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3" />
                      )}
                      {k.delta} vs last month
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-xl border bg-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-semibold">Invoiced revenue vs expenses</h2>
                    <p className="text-xs text-muted-foreground">
                      Last 6 months · invoiced totals and recorded expenses
                    </p>
                  </div>
                </div>
                <div className="h-72">
                  {loading ? (
                    <div className="h-full w-full animate-pulse rounded-lg bg-muted/50" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trend}>
                        <defs>
                          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--destructive)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--destructive)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} />
                        <YAxis
                          stroke="var(--muted-foreground)"
                          fontSize={12}
                          tickFormatter={(v) => `${currencySymbol}${v}`}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "var(--card)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                          }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="var(--primary)"
                          fill="url(#rev)"
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="expenses"
                          stroke="var(--destructive)"
                          fill="url(#exp)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="rounded-xl border bg-card p-5">
                <h2 className="font-semibold mb-1">Invoiced revenue less expenses</h2>
                <p className="text-xs text-muted-foreground mb-4">Net by month</p>
                <div className="h-72">
                  {loading ? (
                    <div className="h-full w-full animate-pulse rounded-lg bg-muted/50" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} />
                        <YAxis
                          stroke="var(--muted-foreground)"
                          fontSize={12}
                          tickFormatter={(v) => `${currencySymbol}${v}`}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "var(--card)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                          }}
                        />
                        <Bar dataKey="cashflow" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Recent activity */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border bg-card">
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="font-semibold">Recent invoices</h2>
                  <Link to="/invoices" className="text-xs text-primary hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y">
                  {invoices.length === 0 && (
                    <div className="p-6 text-sm text-muted-foreground text-center">
                      No invoices yet.{" "}
                      <Link to="/invoices" className="text-primary hover:underline">
                        Create one →
                      </Link>
                    </div>
                  )}
                  {invoices.slice(0, 5).map((i) => (
                    <div key={i.id} className="flex items-center justify-between p-4">
                      <div>
                        <div className="font-medium text-sm">{i.invoice_number}</div>
                        <div className="text-xs text-muted-foreground">
                          {i.customer_id ? (customerMap.get(i.customer_id) ?? "—") : "No customer"}{" "}
                          · {i.issue_date}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-sm">{fmt(Number(i.total))}</div>
                        <div
                          className={`text-xs uppercase tracking-wide ${i.status === "paid" ? "text-emerald-600" : i.status === "overdue" ? "text-rose-600" : "text-muted-foreground"}`}
                        >
                          {i.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border bg-card">
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="font-semibold">Recent expenses</h2>
                  <Link to="/expenses" className="text-xs text-primary hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y">
                  {expenses.length === 0 && (
                    <div className="p-6 text-sm text-muted-foreground text-center">
                      No expenses yet.{" "}
                      <Link to="/expenses" className="text-primary hover:underline">
                        Scan a receipt →
                      </Link>
                    </div>
                  )}
                  {expenses.slice(0, 5).map((e) => (
                    <div key={e.id} className="flex items-center justify-between p-4">
                      <div>
                        <div className="font-medium text-sm">{e.vendor ?? "Unknown vendor"}</div>
                        <div className="text-xs text-muted-foreground">
                          {e.category ?? "Uncategorized"} · {e.expense_date}
                        </div>
                      </div>
                      <div className="font-semibold text-sm">{fmt(Number(e.amount))}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )
      ) : null}
    </div>
  );
}
