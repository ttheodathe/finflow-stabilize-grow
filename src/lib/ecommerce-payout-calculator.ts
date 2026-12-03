export type EcommercePayoutInputs = {
  grossSales: number;
  shippingCollected: number;
  discounts: number;
  refunds: number;
  marketplaceFees: number;
  paymentProcessingFees: number;
  shippingAndFulfillmentCharges: number;
  taxWithheld: number;
  reservesWithheld: number;
  otherDeductions: number;
  otherCredits: number;
  actualDeposit?: number | null;
};

export type EcommercePayoutResult = {
  expectedPayout: number;
  totalCredits: number;
  totalDeductions: number;
  actualDeposit: number | null;
  variance: number | null;
};

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateEcommercePayout(
  inputs: EcommercePayoutInputs,
): EcommercePayoutResult {
  const values = [
    inputs.grossSales,
    inputs.shippingCollected,
    inputs.discounts,
    inputs.refunds,
    inputs.marketplaceFees,
    inputs.paymentProcessingFees,
    inputs.shippingAndFulfillmentCharges,
    inputs.taxWithheld,
    inputs.reservesWithheld,
    inputs.otherDeductions,
    inputs.otherCredits,
  ];

  if (
    values.some((value) => !Number.isFinite(value) || value < 0) ||
    (inputs.actualDeposit != null &&
      (!Number.isFinite(inputs.actualDeposit) || inputs.actualDeposit < 0))
  ) {
    throw new RangeError("Payout inputs must be finite, non-negative amounts.");
  }

  const totalCredits = roundMoney(
    inputs.shippingCollected + inputs.otherCredits,
  );
  const totalDeductions = roundMoney(
    inputs.discounts +
      inputs.refunds +
      inputs.marketplaceFees +
      inputs.paymentProcessingFees +
      inputs.shippingAndFulfillmentCharges +
      inputs.taxWithheld +
      inputs.reservesWithheld +
      inputs.otherDeductions,
  );
  const expectedPayout = roundMoney(
    inputs.grossSales + totalCredits - totalDeductions,
  );
  const actualDeposit =
    inputs.actualDeposit == null ? null : roundMoney(inputs.actualDeposit);

  return {
    expectedPayout,
    totalCredits,
    totalDeductions,
    actualDeposit,
    variance:
      actualDeposit == null
        ? null
        : roundMoney(actualDeposit - expectedPayout),
  };
}
