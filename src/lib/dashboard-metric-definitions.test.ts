import { test } from "node:test";
import assert from "node:assert/strict";
import { dashboardMetricDescriptions } from "./dashboard-metric-definitions.ts";

test("dashboard KPI descriptions disclose the all-time and as-of semantics", () => {
  assert.match(dashboardMetricDescriptions["Invoiced revenue"], /recorded to date/);
  assert.match(dashboardMetricDescriptions["Payments received"], /all-time/);
  assert.match(dashboardMetricDescriptions.Expenses, /recorded to date/);
  assert.match(dashboardMetricDescriptions.Outstanding, /as of today/);
  assert.match(dashboardMetricDescriptions["Overdue invoices"], /as of today/);
});

test("dashboard does not present invoiced less expenses as accounting profit", () => {
  const description = dashboardMetricDescriptions["Invoiced less expenses"];
  assert.match(description, /not cash profit/);
  assert.match(description, /full net-income calculation/);
});

test("cash balance is distinguished from invoiced revenue and payments", () => {
  assert.match(dashboardMetricDescriptions["Cash balance"], /active bank accounts/);
  assert.notEqual(
    dashboardMetricDescriptions["Cash balance"],
    dashboardMetricDescriptions["Payments received"],
  );
});
