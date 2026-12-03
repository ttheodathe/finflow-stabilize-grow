import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useState,
  type HTMLInputTypeAttribute,
} from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { ArrowRight, Download, FileText, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  calculateInvoiceTotals,
  type InvoiceLineItemDraft,
} from "@/lib/invoice-generator";

const SITE_URL = "https://www.finflowtrack.com";
const PAGE_URL = `${SITE_URL}/tools/invoice-generator`;
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "RWF", "KES", "NGN", "ZAR", "CHF"];

type EditableLineItem = InvoiceLineItemDraft & { id: number };

export const Route = createFileRoute("/tools/invoice-generator")({
  component: InvoiceGeneratorPage,
  head: () => ({
    meta: [
      { title: "Free Invoice Generator for Small Business | FinFlow Track" },
      {
        name: "description",
        content:
          "Create a professional invoice online, calculate line items and tax, and download a PDF. No signup required; your invoice details stay in your browser.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Free Invoice Generator for Small Business" },
      {
        property: "og:description",
        content:
          "Create an invoice, preview the totals, and download a clean PDF without creating an account.",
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
          name: "FinFlow Track Free Invoice Generator",
          url: PAGE_URL,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description:
            "A browser-based invoice creator that calculates line totals and tax and downloads a PDF without sending invoice details to a server.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Is this invoice generator free?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. You can create an invoice and download a PDF without creating an account.",
              },
            },
            {
              "@type": "Question",
              name: "Do I need to sign up to download an invoice?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. The invoice is generated in your browser and does not require an account.",
              },
            },
            {
              "@type": "Question",
              name: "Are my invoice details uploaded?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. This tool calculates the invoice and creates the PDF in your browser. It does not send or save the details to FinFlow Track.",
              },
            },
          ],
        }),
      },
    ],
  }),
});

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: HTMLInputTypeAttribute;
  required?: boolean;
}) {
  return (
    <label htmlFor={id} className="block space-y-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
      />
    </label>
  );
}

function InvoiceGeneratorPage() {
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-001");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<EditableLineItem[]>([
    { id: 1, description: "Services", quantity: "1", unitPrice: "0" },
  ]);
  const [nextItemId, setNextItemId] = useState(2);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const issue = new Date();
    const due = new Date(issue);
    due.setDate(due.getDate() + 30);
    setIssueDate(formatDate(issue));
    setDueDate(formatDate(due));
  }, []);

  const totals = useMemo(() => {
    try {
      return calculateInvoiceTotals(items, taxRate);
    } catch {
      return null;
    }
  }, [items, taxRate]);

  const invoiceReady = Boolean(
    businessName.trim() &&
      customerName.trim() &&
      invoiceNumber.trim() &&
      issueDate &&
      dueDate &&
      totals &&
      totals.lineItems.length > 0 &&
      totals.lineItems.every((item) => item.description && item.quantity > 0),
  );

  function updateItem(id: number, changes: Partial<EditableLineItem>) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
    setError("");
    setMessage("");
  }

  function addItem() {
    setItems((current) => [
      ...current,
      { id: nextItemId, description: "", quantity: "1", unitPrice: "0" },
    ]);
    setNextItemId((current) => current + 1);
    setError("");
    setMessage("");
  }

  function removeItem(id: number) {
    setItems((current) =>
      current.length > 1 ? current.filter((item) => item.id !== id) : current,
    );
    setError("");
    setMessage("");
  }

  function downloadPdf() {
    setError("");
    setMessage("");

    if (!invoiceReady || !totals) {
      setError(
        "Complete the required business, customer, date, and line-item fields first.",
      );
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(24, 45, 38);
    doc.text("INVOICE", 14, 22);

    doc.setFontSize(12);
    doc.text(doc.splitTextToSize(businessName.trim(), 88), 14, 34);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    const businessLines = [businessAddress, businessEmail]
      .map((value) => value.trim())
      .filter(Boolean);
    if (businessLines.length > 0) {
      doc.text(doc.splitTextToSize(businessLines.join("\n"), 88), 14, 41);
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(24, 45, 38);
    doc.text("INVOICE DETAILS", pageWidth - 14, 34, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(`Number: ${invoiceNumber.trim()}`, pageWidth - 14, 41, {
      align: "right",
    });
    doc.text(`Issue date: ${issueDate}`, pageWidth - 14, 47, {
      align: "right",
    });
    doc.text(`Due date: ${dueDate}`, pageWidth - 14, 53, {
      align: "right",
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(24, 45, 38);
    doc.text("BILL TO", 14, 69);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(doc.splitTextToSize(customerName.trim(), 88), 14, 76);
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    const customerLines = [customerAddress, customerEmail]
      .map((value) => value.trim())
      .filter(Boolean);
    if (customerLines.length > 0) {
      doc.text(doc.splitTextToSize(customerLines.join("\n"), 88), 14, 83);
    }

    autoTable(doc, {
      startY: 104,
      head: [["Description", "Quantity", "Unit price", "Amount"]],
      body: totals.lineItems.map((item) => [
        item.description,
        String(item.quantity),
        formatMoney(item.unitPrice, currency),
        formatMoney(item.amount, currency),
      ]),
      theme: "striped",
      margin: { left: 14, right: 14 },
      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: 3,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [24, 75, 57],
        textColor: 255,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 88 },
        1: { cellWidth: 24, halign: "right" },
        2: { cellWidth: 32, halign: "right" },
        3: { cellWidth: 32, halign: "right" },
      },
    });

    const tableY =
      (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? 112;
    let cursorY = tableY + 12;
    if (cursorY > 246) {
      doc.addPage();
      cursorY = 22;
    }

    const totalRows = [
      ["Subtotal", formatMoney(totals.subtotal, currency)],
      [`Tax (${totals.taxRate}%)`, formatMoney(totals.tax, currency)],
      ["Total due", formatMoney(totals.total, currency)],
    ];
    totalRows.forEach(([label, amount], index) => {
      const isTotal = index === totalRows.length - 1;
      doc.setFont("helvetica", isTotal ? "bold" : "normal");
      doc.setFontSize(isTotal ? 12 : 9);
      doc.setTextColor(24, 45, 38);
      doc.text(label, pageWidth - 82, cursorY);
      doc.text(amount, pageWidth - 14, cursorY, { align: "right" });
      cursorY += isTotal ? 10 : 7;
    });

    if (notes.trim()) {
      cursorY += 5;
      const noteLines = doc.splitTextToSize(notes.trim(), pageWidth - 28);
      if (cursorY + noteLines.length * 5 > 270) {
        doc.addPage();
        cursorY = 22;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("Notes", 14, cursorY);
      cursorY += 6;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(noteLines, 14, cursorY);
    }

    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(130, 138, 145);
      doc.text("Created with FinFlow Track's free invoice generator", 14, 285);
      doc.text(`Page ${page} of ${pageCount}`, pageWidth - 14, 285, {
        align: "right",
      });
    }

    const safeName =
      invoiceNumber.trim().replace(/[^a-z0-9-_]/gi, "-").replace(/-+/g, "-") ||
      "invoice";
    doc.save(`${safeName}.pdf`);
    setMessage(
      "Your PDF download has started. The invoice was generated in this browser.",
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span>Tools</span>
          <span className="mx-2">/</span>
          <span className="text-foreground" aria-current="page">
            Invoice generator
          </span>
        </nav>

        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
            <FileText className="h-4 w-4" />
            Free tool · No account required
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Free Invoice Generator for Small Businesses
          </h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Create a clear invoice, add your line items, calculate tax and totals,
            and download a PDF. Fill in the details below to make an invoice for
            a client or customer.
          </p>
        </header>

        <div className="mt-9 grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <section
            className="space-y-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-7"
            aria-labelledby="invoice-form-heading"
          >
            <div>
              <h2 id="invoice-form-heading" className="text-xl font-semibold">
                Your invoice details
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fields marked with * are required.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="business-name"
                label="Your business name *"
                value={businessName}
                onChange={setBusinessName}
                placeholder="Example: Greenfield Studio"
                required
              />
              <TextField
                id="business-email"
                label="Business email"
                value={businessEmail}
                onChange={setBusinessEmail}
                placeholder="billing@example.com"
                type="email"
              />
              <div className="sm:col-span-2">
                <TextField
                  id="business-address"
                  label="Business address"
                  value={businessAddress}
                  onChange={setBusinessAddress}
                  placeholder="Street, city, country"
                />
              </div>
            </div>

            <div className="border-t pt-5">
              <h3 className="font-semibold">Customer</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <TextField
                  id="customer-name"
                  label="Customer or company name *"
                  value={customerName}
                  onChange={setCustomerName}
                  placeholder="Example: Northstar Consulting"
                  required
                />
                <TextField
                  id="customer-email"
                  label="Customer email"
                  value={customerEmail}
                  onChange={setCustomerEmail}
                  placeholder="accounts@example.com"
                  type="email"
                />
                <div className="sm:col-span-2">
                  <TextField
                    id="customer-address"
                    label="Customer address"
                    value={customerAddress}
                    onChange={setCustomerAddress}
                    placeholder="Street, city, country"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-5">
              <h3 className="font-semibold">Invoice information</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <TextField
                  id="invoice-number"
                  label="Invoice number *"
                  value={invoiceNumber}
                  onChange={setInvoiceNumber}
                  required
                />
                <label htmlFor="invoice-currency" className="block space-y-1.5">
                  <span className="text-sm font-medium">Currency</span>
                  <select
                    id="invoice-currency"
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {CURRENCIES.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </label>
                <TextField
                  id="issue-date"
                  label="Issue date *"
                  value={issueDate}
                  onChange={setIssueDate}
                  type="date"
                  required
                />
                <TextField
                  id="due-date"
                  label="Due date *"
                  value={dueDate}
                  onChange={setDueDate}
                  type="date"
                  required
                />
              </div>
            </div>

            <div className="border-t pt-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Items or services</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add each product, service, or charge on its own row.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addItem}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                  Add item
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {items.map((item, index) => (
                  <div key={item.id} className="rounded-xl border p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium">Item {index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                        aria-label={`Remove item ${index + 1}`}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px_140px]">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-muted-foreground">
                          Description *
                        </span>
                        <input
                          value={item.description}
                          onChange={(event) =>
                            updateItem(item.id, { description: event.target.value })
                          }
                          placeholder="Describe the item or service"
                          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-muted-foreground">
                          Quantity *
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(item.id, { quantity: event.target.value })
                          }
                          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-muted-foreground">
                          Unit price *
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(event) =>
                            updateItem(item.id, { unitPrice: event.target.value })
                          }
                          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 border-t pt-5 sm:grid-cols-2">
              <TextField
                id="tax-rate"
                label="Tax rate (%)"
                value={taxRate}
                onChange={setTaxRate}
                placeholder="0"
              />
              <label
                htmlFor="invoice-notes"
                className="block space-y-1.5 sm:col-span-2"
              >
                <span className="text-sm font-medium">
                  Notes or payment instructions
                </span>
                <textarea
                  id="invoice-notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Add agreed payment instructions or a short note."
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {message && (
              <p
                role="status"
                className="rounded-lg border border-emerald-600/20 bg-emerald-600/5 p-3 text-sm text-emerald-800"
              >
                {message}
              </p>
            )}
            <button
              type="button"
              onClick={downloadPdf}
              disabled={!invoiceReady}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Download invoice PDF
            </button>
            <p className="text-xs leading-5 text-muted-foreground">
              This tool creates a document only. It does not send invoices,
              collect payments, or determine the tax rules that apply to your
              business.
            </p>
          </section>

          <aside className="space-y-5 xl:sticky xl:top-24">
            <section
              className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
              aria-labelledby="preview-heading"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="preview-heading" className="text-lg font-semibold">
                  Invoice preview
                </h2>
                <span className="text-xs text-muted-foreground">{currency}</span>
              </div>
              <div className="mt-5 rounded-xl border bg-white p-4 text-slate-900 sm:p-6">
                <div className="flex items-start justify-between gap-3 border-b pb-4">
                  <div className="min-w-0">
                    <p className="text-xl font-bold tracking-tight">INVOICE</p>
                    <p className="mt-1 break-words text-sm font-semibold">
                      {businessName || "Your business name"}
                    </p>
                    {businessAddress && (
                      <p className="mt-1 whitespace-pre-wrap break-words text-xs text-slate-500">
                        {businessAddress}
                      </p>
                    )}
                    {businessEmail && (
                      <p className="break-words text-xs text-slate-500">
                        {businessEmail}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right text-xs">
                    <p className="font-semibold">{invoiceNumber || "INV-001"}</p>
                    <p className="mt-1 text-slate-500">
                      Issued: {issueDate || "—"}
                    </p>
                    <p className="text-slate-500">Due: {dueDate || "—"}</p>
                  </div>
                </div>
                <div className="py-4">
                  <p className="text-[10px] font-bold tracking-wider text-slate-500">
                    BILL TO
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold">
                    {customerName || "Customer name"}
                  </p>
                  {customerAddress && (
                    <p className="whitespace-pre-wrap break-words text-xs text-slate-500">
                      {customerAddress}
                    </p>
                  )}
                  {customerEmail && (
                    <p className="break-words text-xs text-slate-500">
                      {customerEmail}
                    </p>
                  )}
                </div>
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full table-fixed text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-2 py-2 text-left font-medium">
                          Description
                        </th>
                        <th className="w-14 px-1 py-2 text-right font-medium">
                          Qty
                        </th>
                        <th className="w-24 px-1 py-2 text-right font-medium">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(totals?.lineItems ?? []).map((item, index) => (
                        <tr key={items[index]?.id ?? index} className="border-t">
                          <td className="break-words px-2 py-2">
                            {item.description || "Item description"}
                          </td>
                          <td className="px-1 py-2 text-right">{item.quantity}</td>
                          <td className="px-1 py-2 text-right">
                            {formatMoney(item.amount, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="ml-auto mt-4 max-w-52 space-y-2 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Subtotal</span>
                    <span>{formatMoney(totals?.subtotal ?? 0, currency)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Tax ({totals?.taxRate ?? 0}%)
                    </span>
                    <span>{formatMoney(totals?.tax ?? 0, currency)}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-t pt-2 text-sm font-bold">
                    <span>Total due</span>
                    <span>{formatMoney(totals?.total ?? 0, currency)}</span>
                  </div>
                </div>
                {notes && (
                  <div className="mt-5 whitespace-pre-wrap border-t pt-3 text-xs text-slate-500">
                    {notes}
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Your entries stay in this browser session. The PDF is created on
                  your device; details are not sent to or saved by FinFlow Track.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-5">
              <h2 className="font-semibold">Need to manage invoices over time?</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                This generator creates a one-time PDF. FinFlow Track's accounting
                workspace can help you keep invoice, customer, expense, payment,
                and receivables records together.
              </p>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Start with the Free plan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          </aside>
        </div>

        <section className="mt-14 grid gap-8 border-t pt-10 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold">How to create an invoice</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Enter your business name and the customer's billing details.</li>
              <li>Add an invoice number, issue date, due date, and currency.</li>
              <li>List each product or service with its quantity and unit price.</li>
              <li>Enter a tax rate if it applies, then check the calculated total.</li>
              <li>Download the PDF and review it before sending it to your customer.</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              For a more detailed walkthrough, read the{" "}
              <Link
                to="/blog/how-to-create-an-invoice"
                className="font-medium text-primary hover:underline"
              >
                small-business invoice creation guide
              </Link>.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold">
              A note about taxes and invoice requirements
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Invoice fields and tax rules vary by country, business type, and
              transaction. This tool performs the arithmetic for the rate you
              enter; it does not decide whether a tax applies or replace local
              accounting or tax advice. Check the requirements that apply to your
              business before issuing an invoice.
            </p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              You can also read our guide to{" "}
              <Link
                to="/blog/invoice-payment-terms"
                className="font-medium text-primary hover:underline"
              >
                invoice payment terms
              </Link>.
            </p>
          </div>
        </section>

        <section
          className="mt-12 border-t pt-10"
          aria-labelledby="invoice-faq-heading"
        >
          <h2 id="invoice-faq-heading" className="text-2xl font-semibold">
            Invoice generator FAQs
          </h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <details className="rounded-xl border p-4">
              <summary className="cursor-pointer font-medium">
                Is this invoice generator free?
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Yes. You can fill in the invoice and download the PDF without
                creating an account.
              </p>
            </details>
            <details className="rounded-xl border p-4">
              <summary className="cursor-pointer font-medium">
                Do I need to sign up?
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                No. The generator works in your browser and does not require an
                account or email address.
              </p>
            </details>
            <details className="rounded-xl border p-4">
              <summary className="cursor-pointer font-medium">
                Are my invoice details stored?
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                No. The tool does not send or save invoice details to FinFlow
                Track. Download the PDF before closing or reloading the page.
              </p>
            </details>
            <details className="rounded-xl border p-4">
              <summary className="cursor-pointer font-medium">Can I add tax?</summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Yes. Enter the tax percentage that applies to your transaction.
                The tool calculates the amount, but it does not determine your
                local tax obligations.
              </p>
            </details>
            <details className="rounded-xl border p-4">
              <summary className="cursor-pointer font-medium">
                Can I save invoices and track whether customers have paid?
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                This one-time generator does not save invoice history or track
                payments. FinFlow Track provides an account-based invoicing and
                financial-record workflow for businesses that need ongoing
                records.
              </p>
            </details>
            <details className="rounded-xl border p-4">
              <summary className="cursor-pointer font-medium">
                Does this tool replace accounting software?
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                No. It creates a PDF document only. It does not maintain your
                books, manage receivables, or reconcile payments.
              </p>
            </details>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
