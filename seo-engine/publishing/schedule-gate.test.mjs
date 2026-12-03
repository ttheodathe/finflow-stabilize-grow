import test from "node:test";
import assert from "node:assert/strict";
import { getScheduleDecision, localDateInTimeZone } from "./schedule-gate.mjs";

const calendar = {
  period: { start: "2026-12-03", end: "2027-01-01", timeZone: "Africa/Kigali" },
  releaseSlots: [
    { date: "2026-12-09", slug: "free-accounting-software-for-small-business", operation: "EXISTING_ARTICLE_UPDATE" },
    { date: "2027-01-01", slug: "invoice-payment-terms", operation: "EXISTING_ARTICLE_UPDATE" },
  ],
};

test("converts the scheduled UTC run to the Kigali calendar date", () => {
  assert.equal(localDateInTimeZone(new Date("2026-12-09T03:00:00.000Z"), "Africa/Kigali"), "2026-12-09");
});

test("opens the gate for a planned release date and returns its exact slug", () => {
  const result = getScheduleDecision({
    calendar,
    eventName: "schedule",
    now: new Date("2026-12-09T03:00:00.000Z"),
  });
  assert.equal(result.run, true);
  assert.equal(result.expectedSlug, "free-accounting-software-for-small-business");
  assert.equal(result.publishDate, "2026-12-09");
});

test("does not open the gate on a non-release day", () => {
  const result = getScheduleDecision({
    calendar,
    eventName: "schedule",
    now: new Date("2026-12-10T03:00:00.000Z"),
  });
  assert.equal(result.run, false);
  assert.equal(result.reason, "not-a-release-date");
});

test("stops after the 30-day calendar ends", () => {
  const result = getScheduleDecision({
    calendar,
    eventName: "schedule",
    now: new Date("2027-01-02T03:00:00.000Z"),
  });
  assert.equal(result.run, false);
  assert.equal(result.reason, "outside-calendar-window");
});

test("keeps manual dispatch available for the existing explicit workflow gates", () => {
  const result = getScheduleDecision({
    calendar,
    eventName: "workflow_dispatch",
    now: new Date("2027-02-01T03:00:00.000Z"),
  });
  assert.equal(result.run, true);
  assert.equal(result.expectedSlug, "");
});

test("rejects multiple releases on the same calendar date", () => {
  assert.throws(() => getScheduleDecision({
    calendar: {
      ...calendar,
      releaseSlots: [
        ...calendar.releaseSlots,
        { date: "2026-12-09", slug: "second-post", operation: "EXISTING_ARTICLE_UPDATE" },
      ],
    },
    eventName: "schedule",
    now: new Date("2026-12-09T03:00:00.000Z"),
  }), /Multiple publication slots/);
});

test("rejects an unsupported event instead of treating it as publishable", () => {
  const result = getScheduleDecision({
    calendar,
    eventName: "push",
    now: new Date("2026-12-09T03:00:00.000Z"),
  });
  assert.equal(result.run, false);
  assert.equal(result.reason, "unsupported-event");
});

test("rejects a calendar configured with a different timezone", () => {
  assert.throws(() => getScheduleDecision({
    calendar: {
      ...calendar,
      period: { ...calendar.period, timeZone: "UTC" },
    },
    eventName: "schedule",
    now: new Date("2026-12-09T03:00:00.000Z"),
  }), /timezone is invalid/);
});

test("rejects a malformed slug in a due release slot", () => {
  assert.throws(() => getScheduleDecision({
    calendar: {
      ...calendar,
      releaseSlots: [
        { date: "2026-12-09", slug: "../unexpected", operation: "EXISTING_ARTICLE_UPDATE" },
      ],
    },
    eventName: "schedule",
    now: new Date("2026-12-09T03:00:00.000Z"),
  }), /invalid slug/);
});
