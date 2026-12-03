import test from "node:test";
import assert from "node:assert/strict";
import { findAccountingSoftware } from "./accounting-software-finder.ts";
import type { FinderAnswers } from "./accounting-software-finder.ts";

const base: FinderAnswers = {
  country: "US",
  deployment: "cloud",
  invoiceVolume: "low",
  teamSize: "solo",
  accountantAccess: false,
  bankPreference: "either",
};

test("US solo businesses see the US free plans as potential matches", () => {
  const result = findAccountingSoftware(base);
  const names = result.matches.map((match) => match.plan.name);
  assert.ok(names.includes("QuickBooks Free"));
  assert.ok(names.includes("Wave Starter"));
  assert.ok(names.includes("Zoho Books Free (US)"));
  assert.ok(names.includes("FinFlow Track Free"));
});

test("Wave is placed in the country-restricted group outside the US and Canada", () => {
  const result = findAccountingSoftware({ ...base, country: "RW" });
  assert.ok(result.countryRestricted.some((match) => match.plan.id === "wave"));
  assert.ok(!result.matches.some((match) => match.plan.id === "wave"));
});

test("US-specific plan terms are not presented as confirmed outside the US", () => {
  const result = findAccountingSoftware({ ...base, country: "RW" });
  const quickBooks = result.matches.find((match) => match.plan.id === "quickbooks");
  const zoho = result.matches.find((match) => match.plan.id === "zoho");
  assert.ok(quickBooks);
  assert.ok(zoho);
  assert.ok(
    quickBooks.warnings.some((warning) => warning.includes("does not confirm availability")),
  );
  assert.ok(zoho.warnings.some((warning) => warning.includes("does not confirm availability")));
  assert.ok(!result.countryRestricted.some((match) => match.plan.id === "quickbooks"));
  assert.ok(!result.countryRestricted.some((match) => match.plan.id === "zoho"));
});

test("QuickBooks Free is flagged when the selected volume exceeds two invoices monthly", () => {
  const result = findAccountingSoftware({ ...base, invoiceVolume: "medium" });
  const quickBooks = result.matches.find((match) => match.plan.id === "quickbooks");
  assert.ok(quickBooks);
  assert.ok(quickBooks.warnings.some((warning) => warning.includes("invoice limit")));
  assert.notEqual(quickBooks.tier, "Potential match");
});

test("one-user desktop tools are not offered for a cloud-only preference", () => {
  const result = findAccountingSoftware({ ...base, deployment: "cloud" });
  assert.ok(!result.matches.some((match) => match.plan.id === "manager"));
  assert.ok(!result.matches.some((match) => match.plan.id === "gnucash"));
});

test("desktop and self-hosted options appear when the visitor is open to any delivery model", () => {
  const result = findAccountingSoftware({ ...base, deployment: "any" });
  assert.ok(result.matches.some((match) => match.plan.id === "manager"));
  assert.ok(result.matches.some((match) => match.plan.id === "gnucash"));
  assert.ok(result.matches.some((match) => match.plan.id === "akaunting"));
});

test("team and accountant constraints lower a single-user plan's fit", () => {
  const result = findAccountingSoftware({
    ...base,
    teamSize: "small",
    accountantAccess: true,
  });
  const quickBooks = result.matches.find((match) => match.plan.id === "quickbooks");
  assert.ok(quickBooks);
  assert.ok(quickBooks.warnings.some((warning) => warning.includes("user limit")));
  assert.ok(quickBooks.warnings.some((warning) => warning.includes("accountant access")));
});

test("a separately included accountant can satisfy a two-person access need", () => {
  const result = findAccountingSoftware({
    ...base,
    country: "US",
    teamSize: "small",
    accountantAccess: true,
  });
  const zoho = result.matches.find((match) => match.plan.id === "zoho");
  assert.ok(zoho);
  assert.ok(!zoho.warnings.some((warning) => warning.includes("user limit")));
});

test("automatic bank-feed preference penalizes plans where the feature is not included", () => {
  const result = findAccountingSoftware({ ...base, bankPreference: "automatic" });
  const wave = result.matches.find((match) => match.plan.id === "wave");
  assert.ok(wave);
  assert.ok(wave.warnings.some((warning) => warning.includes("Automatic bank feeds")));
});
