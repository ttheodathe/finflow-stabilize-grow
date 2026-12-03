import assert from "node:assert/strict";
import test from "node:test";
import { calculateEcommercePayout } from "./ecommerce-payout-calculator.ts";

test("calculates an expected payout from sales, credits, and deductions", () => {
  const result = calculateEcommercePayout({
    grossSales: 1200,
    shippingCollected: 25,
    discounts: 60,
    refunds: 40,
    marketplaceFees: 35,
    paymentProcessingFees: 22,
    shippingAndFulfillmentCharges: 18,
    taxWithheld: 20,
    reservesWithheld: 10,
    otherDeductions: 15,
    otherCredits: 5,
  });

  assert.equal(result.totalCredits, 30);
  assert.equal(result.totalDeductions, 220);
  assert.equal(result.expectedPayout, 1010);
  assert.equal(result.actualDeposit, null);
  assert.equal(result.variance, null);
});

test("compares an actual bank deposit with the expected payout", () => {
  const result = calculateEcommercePayout({
    grossSales: 1200,
    shippingCollected: 0,
    discounts: 0,
    refunds: 0,
    marketplaceFees: 30,
    paymentProcessingFees: 20,
    shippingAndFulfillmentCharges: 0,
    taxWithheld: 0,
    reservesWithheld: 0,
    otherDeductions: 0,
    otherCredits: 0,
    actualDeposit: 1140,
  });

  assert.equal(result.expectedPayout, 1150);
  assert.equal(result.variance, -10);
});

test("rounds monetary results to cents", () => {
  const result = calculateEcommercePayout({
    grossSales: 10.105,
    shippingCollected: 0,
    discounts: 0,
    refunds: 0,
    marketplaceFees: 0,
    paymentProcessingFees: 0,
    shippingAndFulfillmentCharges: 0,
    taxWithheld: 0,
    reservesWithheld: 0,
    otherDeductions: 0,
    otherCredits: 0,
    actualDeposit: 10.11,
  });

  assert.equal(result.expectedPayout, 10.11);
  assert.equal(result.variance, 0);
});

test("rejects negative or non-finite amounts", () => {
  assert.throws(
    () =>
      calculateEcommercePayout({
        grossSales: -1,
        shippingCollected: 0,
        discounts: 0,
        refunds: 0,
        marketplaceFees: 0,
        paymentProcessingFees: 0,
        shippingAndFulfillmentCharges: 0,
        taxWithheld: 0,
        reservesWithheld: 0,
        otherDeductions: 0,
        otherCredits: 0,
      }),
    RangeError,
  );
});

test("allows a zero payout when there are no transactions", () => {
  const result = calculateEcommercePayout({
    grossSales: 0,
    shippingCollected: 0,
    discounts: 0,
    refunds: 0,
    marketplaceFees: 0,
    paymentProcessingFees: 0,
    shippingAndFulfillmentCharges: 0,
    taxWithheld: 0,
    reservesWithheld: 0,
    otherDeductions: 0,
    otherCredits: 0,
  });

  assert.equal(result.expectedPayout, 0);
});
