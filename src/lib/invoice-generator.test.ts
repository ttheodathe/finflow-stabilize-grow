import assert from "node:assert/strict";
import test from "node:test";
import { calculateInvoiceTotals } from "./invoice-generator.ts";

test("calculates invoice line amounts, subtotal, tax, and total", () => {
  const result = calculateInvoiceTotals(
    [
      { description: "Consulting", quantity: "2", unitPrice: "75" },
      { description: "Design", quantity: "1", unitPrice: "50" },
    ],
    "15",
  );

  assert.deepEqual(result.lineItems.map((item) => item.amount), [150, 50]);
  assert.equal(result.subtotal, 200);
  assert.equal(result.tax, 30);
  assert.equal(result.total, 230);
});

test("rounds decimal line items and tax to two currency decimals", () => {
  const result = calculateInvoiceTotals(
    [{ description: "Small item", quantity: "3", unitPrice: "0.1" }],
    "10",
  );

  assert.equal(result.subtotal, 0.3);
  assert.equal(result.tax, 0.03);
  assert.equal(result.total, 0.33);
});

test("treats blank optional numeric fields as zero", () => {
  const result = calculateInvoiceTotals(
    [{ description: "No charge", quantity: "", unitPrice: "" }],
    "",
  );

  assert.equal(result.subtotal, 0);
  assert.equal(result.tax, 0);
  assert.equal(result.total, 0);
});

test("rejects negative or non-finite values", () => {
  const invalidQuantity = [
    { description: "Invalid", quantity: "-1", unitPrice: "10" },
  ];
  assert.throws(
    () => calculateInvoiceTotals(invalidQuantity, "0"),
    RangeError,
  );

  const invalidTax = [
    { description: "Invalid", quantity: "1", unitPrice: "10" },
  ];
  assert.throws(() => calculateInvoiceTotals(invalidTax, "NaN"), RangeError);
});
