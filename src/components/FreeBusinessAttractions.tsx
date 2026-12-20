import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  BookOpen,
  Calculator,
  Clock3,
  FileSpreadsheet,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import { jsPDF } from "jspdf";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Attraction = "books" | "forecast" | "aging";

type ExportRow = (string | number)[][];

function downloadCsv(filename: string, rows: ExportRow, tool: string) {
  trackEvent("finance_tool_export", { tool_name: tool, export_format: "csv" });
  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadExcel(filename: string, rows: ExportRow, tool: string) {
  trackEvent("finance_tool_export", { tool_name: tool, export_format: "excel_xml" });
  const xmlEscape = (value: string | number) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const body = rows
    .map(
      (row) =>
        `<Row>${row.map((cell) => `<Cell><Data ss:Type="String">${xmlEscape(cell)}</Data></Cell>`).join("")}</Row>`,
    )
    .join("");
  const workbook = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="FinFlow Export"><Table>${body}</Table></Worksheet></Workbook>`;
  const blob = new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.replace(/\.csv$/i, ".xls");
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadPdf(filename: string, rows: ExportRow, tool: string) {
  trackEvent("finance_tool_export", { tool_name: tool, export_format: "pdf" });
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const left = 14;
  let y = 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("FinFlow Track - " + tool, left, y);
  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  rows.forEach((row) => {
    const line = row.map((cell) => String(cell)).join(" | ");
    const wrapped = doc.splitTextToSize(line, 180) as string[];
    if (y + wrapped.length * 4 > 282) {
      doc.addPage();
      y = 16;
    }
    doc.text(wrapped, left, y);
    y += wrapped.length * 4 + 2;
  });
  doc.setFontSize(7);
  doc.text(
    "Planning and recordkeeping aid. Verify entries before relying on this export.",
    left,
    288,
  );
  doc.save(filename.replace(/\.csv$/i, ".pdf"));
}

function ExportActions({
  filename,
  rows,
  tool,
}: {
  filename: string;
  rows: ExportRow;
  tool: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" onClick={() => downloadExcel(filename, rows, tool)}>
        <FileSpreadsheet className="mr-2 h-4 w-4" />
        Excel
      </Button>
      <Button size="sm" variant="outline" onClick={() => downloadPdf(filename, rows, tool)}>
        <FileText className="mr-2 h-4 w-4" />
        PDF
      </Button>
      <Button size="sm" variant="ghost" onClick={() => downloadCsv(filename, rows, tool)}>
        <ArrowDownToLine className="mr-2 h-4 w-4" />
        CSV
      </Button>
    </div>
  );
}

const money = (value: number) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

const tabs: { id: Attraction; title: string; description: string; icon: typeof BookOpen }[] = [
  {
    id: "books",
    title: "Business Book Builder",
    description: "Create a simple sales, cash or expense register and export it for your records.",
    icon: BookOpen,
  },
  {
    id: "forecast",
    title: "13-Week Cash Flow Forecast",
    description: "Map expected weekly receipts and payments to estimate your closing cash balance.",
    icon: Calculator,
  },
  {
    id: "aging",
    title: "Receivables Aging Calculator",
    description: "Group unpaid customer invoices by age so overdue balances are easier to review.",
    icon: Clock3,
  },
];

export function FreeBusinessAttractions({
  initialTool = "books",
}: {
  initialTool?: Attraction;
}) {
  const [active, setActive] = useState<Attraction>(initialTool);
  return (
    <section aria-labelledby="free-attractions-heading" className="border-t bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Free interactive resources
          </p>
          <h2
            id="free-attractions-heading"
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Build better business records—right here
          </h2>
          <p className="mt-4 text-muted-foreground">
            Use these browser-based tools without an account. Your entries stay in this page and are
            not sent to FinFlow Track.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3" role="tablist" aria-label="Free finance tools">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              onClick={() => {
                setActive(tab.id);
                trackEvent("finance_tool_open", { tool_name: tab.id });
              }}
              className={`rounded-xl border p-4 text-left transition-colors ${active === tab.id ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "bg-card hover:border-primary/40"}`}
            >
              <tab.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="mt-3 block font-semibold">{tab.title}</span>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                {tab.description}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          {active === "books" && <BusinessBookBuilder />}
          {active === "forecast" && <CashFlowForecast />}
          {active === "aging" && <ReceivablesAging />}
        </div>
        <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
          These tools provide recordkeeping estimates and templates, not accounting, tax, legal or
          financial advice. Check entries and calculations before relying on them.
        </p>
      </div>
    </section>
  );
}

export function BusinessBookBuilder() {
  const [bookType, setBookType] = useState("Daily sales book");
  const [business, setBusiness] = useState("");
  const [rows, setRows] = useState([
    {
      date: new Date().toISOString().slice(0, 10),
      reference: "",
      description: "",
      amount: "0",
      payment: "Cash",
    },
  ]);
  const total = rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
  const update = (index: number, key: keyof (typeof rows)[number], value: string) =>
    setRows((old) => old.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Business Book Builder</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Start with a simple register. Add rows and export a spreadsheet-compatible CSV.
          </p>
        </div>
        <ExportActions
          filename="finflow-business-book.csv"
          tool="business_book_builder"
          rows={[
            ["Book type", bookType],
            ["Business", business],
            [],
            ["Date", "Reference", "Description", "Amount", "Payment method"],
            ...rows.map((r) => [r.date, r.reference, r.description, r.amount, r.payment]),
            ["", "", "Total", total, ""],
          ]}
        />
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Book type
          <select
            className="mt-1 flex h-10 w-full rounded-md border bg-background px-3"
            value={bookType}
            onChange={(e) => setBookType(e.target.value)}
          >
            <option>Daily sales book</option>
            <option>Cash book</option>
            <option>Expense book</option>
            <option>Purchase book</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Business name (optional)
          <Input
            className="mt-1"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            placeholder="Your business"
          />
        </label>
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="p-2">Date</th>
              <th className="p-2">Reference</th>
              <th className="p-2">Description</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Payment</th>
              <th className="p-2"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr className="border-b" key={i}>
                <td className="p-2">
                  <Input
                    type="date"
                    value={row.date}
                    onChange={(e) => update(i, "date", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Input
                    value={row.reference}
                    onChange={(e) => update(i, "reference", e.target.value)}
                    placeholder="Ref."
                  />
                </td>
                <td className="p-2">
                  <Input
                    value={row.description}
                    onChange={(e) => update(i, "description", e.target.value)}
                    placeholder="Details"
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.amount}
                    onChange={(e) => update(i, "amount", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <select
                    className="h-10 rounded-md border bg-background px-2"
                    value={row.payment}
                    onChange={(e) => update(i, "payment", e.target.value)}
                  >
                    <option>Cash</option>
                    <option>Bank</option>
                    <option>Mobile money</option>
                    <option>Credit</option>
                    <option>Other</option>
                  </select>
                </td>
                <td className="p-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove row"
                    disabled={rows.length === 1}
                    onClick={() => setRows((old) => old.filter((_, n) => n !== i))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={() =>
            setRows((old) => [
              ...old,
              {
                date: new Date().toISOString().slice(0, 10),
                reference: "",
                description: "",
                amount: "0",
                payment: "Cash",
              },
            ])
          }
        >
          <Plus className="mr-2 h-4 w-4" />
          Add row
        </Button>
        <p className="font-semibold">Register total: {money(total)}</p>
      </div>
    </div>
  );
}

export function CashFlowForecast() {
  const [opening, setOpening] = useState("1000");
  const [weeks, setWeeks] = useState(
    Array.from({ length: 13 }, (_, i) => ({ week: i + 1, receipts: "0", payments: "0" })),
  );
  const forecast = useMemo(() => {
    let balance = Number(opening) || 0;
    return weeks.map((w) => {
      const start = balance;
      balance += (Number(w.receipts) || 0) - (Number(w.payments) || 0);
      return { ...w, start, end: balance };
    });
  }, [opening, weeks]);
  const update = (i: number, key: "receipts" | "payments", value: string) =>
    setWeeks((old) => old.map((w, n) => (n === i ? { ...w, [key]: value } : w)));
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">13-Week Cash Flow Forecast</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter expected cash receipts and payments for each week.
          </p>
        </div>
        <ExportActions
          filename="finflow-13-week-cash-flow-forecast.csv"
          tool="cash_flow_forecast"
          rows={[
            [
              "Week",
              "Opening balance",
              "Expected receipts",
              "Expected payments",
              "Closing balance",
            ],
            ...forecast.map((w) => [w.week, w.start, w.receipts, w.payments, w.end]),
          ]}
        />
      </div>
      <label className="mt-5 block max-w-xs text-sm font-medium">
        Opening cash balance
        <Input
          className="mt-1"
          type="number"
          value={opening}
          onChange={(e) => setOpening(e.target.value)}
        />
      </label>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[650px] text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="p-2">Week</th>
              <th className="p-2">Opening</th>
              <th className="p-2">Receipts</th>
              <th className="p-2">Payments</th>
              <th className="p-2">Closing</th>
            </tr>
          </thead>
          <tbody>
            {forecast.map((w, i) => (
              <tr className="border-b" key={w.week}>
                <td className="p-2 font-medium">Week {w.week}</td>
                <td className="p-2 tabular-nums">{money(w.start)}</td>
                <td className="p-2">
                  <Input
                    type="number"
                    value={w.receipts}
                    onChange={(e) => update(i, "receipts", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    value={w.payments}
                    onChange={(e) => update(i, "payments", e.target.value)}
                  />
                </td>
                <td
                  className={`p-2 font-semibold tabular-nums ${w.end < 0 ? "text-destructive" : ""}`}
                >
                  {money(w.end)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Projected closing balance after week 13:{" "}
        <strong className="text-foreground">{money(forecast[12]?.end ?? 0)}</strong>. This is a
        planning estimate based only on the figures entered.
      </p>
    </div>
  );
}

export function ReceivablesAging() {
  const [asOf, setAsOf] = useState(new Date().toISOString().slice(0, 10));
  const [invoices, setInvoices] = useState([
    { customer: "", reference: "", dueDate: new Date().toISOString().slice(0, 10), balance: "0" },
  ]);
  const groups = useMemo(() => {
    const cutoff = new Date(`${asOf}T00:00:00`).getTime();
    const totals = { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, over90: 0 };
    const detail = invoices.map((invoice) => {
      const days = Math.max(
        0,
        Math.floor((cutoff - new Date(`${invoice.dueDate}T00:00:00`).getTime()) / 86400000),
      );
      const balance = Math.max(0, Number(invoice.balance) || 0);
      const bucket =
        days === 0
          ? "current"
          : days <= 30
            ? "d1_30"
            : days <= 60
              ? "d31_60"
              : days <= 90
                ? "d61_90"
                : "over90";
      totals[bucket] += balance;
      return { ...invoice, days, bucket };
    });
    return { totals, detail, total: Object.values(totals).reduce((a, b) => a + b, 0) };
  }, [asOf, invoices]);
  const update = (i: number, key: keyof (typeof invoices)[number], value: string) =>
    setInvoices((old) => old.map((row, n) => (n === i ? { ...row, [key]: value } : row)));
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Receivables Aging Calculator</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Estimate how long customer invoice balances have been overdue.
          </p>
        </div>
        <ExportActions
          filename="finflow-receivables-aging.csv"
          tool="receivables_aging"
          rows={[
            ["Report date", asOf],
            [
              "Customer",
              "Invoice reference",
              "Due date",
              "Outstanding balance",
              "Days overdue",
              "Age group",
            ],
            ...groups.detail.map((r) => [
              r.customer,
              r.reference,
              r.dueDate,
              r.balance,
              r.days,
              r.bucket,
            ]),
            [],
            ["Total outstanding", groups.total],
          ]}
        />
      </div>
      <label className="mt-5 block max-w-xs text-sm font-medium">
        Report date
        <Input
          className="mt-1"
          type="date"
          value={asOf}
          onChange={(e) => setAsOf(e.target.value)}
        />
      </label>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="p-2">Customer</th>
              <th className="p-2">Invoice ref.</th>
              <th className="p-2">Due date</th>
              <th className="p-2">Balance</th>
              <th className="p-2"> </th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((row, i) => (
              <tr className="border-b" key={i}>
                <td className="p-2">
                  <Input
                    value={row.customer}
                    onChange={(e) => update(i, "customer", e.target.value)}
                    placeholder="Customer"
                  />
                </td>
                <td className="p-2">
                  <Input
                    value={row.reference}
                    onChange={(e) => update(i, "reference", e.target.value)}
                    placeholder="INV-001"
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="date"
                    value={row.dueDate}
                    onChange={(e) => update(i, "dueDate", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.balance}
                    onChange={(e) => update(i, "balance", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove invoice"
                    disabled={invoices.length === 1}
                    onClick={() => setInvoices((old) => old.filter((_, n) => n !== i))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button
        className="mt-4"
        variant="outline"
        onClick={() =>
          setInvoices((old) => [
            ...old,
            { customer: "", reference: "", dueDate: asOf, balance: "0" },
          ])
        }
      >
        <Plus className="mr-2 h-4 w-4" />
        Add invoice
      </Button>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {(
          [
            { label: "Not overdue", key: "current" },
            { label: "1–30 days", key: "d1_30" },
            { label: "31–60 days", key: "d31_60" },
            { label: "61–90 days", key: "d61_90" },
            { label: "Over 90 days", key: "over90" },
          ] as const
        ).map((item) => (
          <div key={item.key} className="rounded-lg border bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {money(groups.totals[item.key])}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-4 font-semibold">Total outstanding: {money(groups.total)}</p>
    </div>
  );
}
