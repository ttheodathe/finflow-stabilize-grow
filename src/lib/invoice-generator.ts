export interface InvoiceLineItemDraft {
  description: string;
  quantity: string | number;
  unitPrice: string | number;
}

export interface CalculatedInvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface InvoiceTotals {
  lineItems: CalculatedInvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
}

function toNonNegativeNumber(value: string | number, label: string): number {
  const parsed = typeof value === "string" && value.trim() === "" ? 0 : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new RangeError(`${label} must be a valid non-negative number.`);
  }
  return parsed;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculate invoice amounts using two-decimal currency rounding.
 * This is a document calculator, not a tax-compliance engine.
 */
export function calculateInvoiceTotals(
  items: InvoiceLineItemDraft[],
  taxRateInput: string | number,
): InvoiceTotals {
  const taxRate = toNonNegativeNumber(taxRateInput, "Tax rate");
  const lineItems = items.map((item) => {
    const quantity = toNonNegativeNumber(item.quantity, "Quantity");
    const unitPrice = toNonNegativeNumber(item.unitPrice, "Unit price");
    return {
      description: item.description.trim(),
      quantity,
      unitPrice,
      amount: roundMoney(quantity * unitPrice),
    };
  });

  const subtotal = roundMoney(
    lineItems.reduce((total, item) => total + item.amount, 0),
  );
  const tax = roundMoney(subtotal * (taxRate / 100));

  return {
    lineItems,
    subtotal,
    taxRate,
    tax,
    total: roundMoney(subtotal + tax),
  };
}
