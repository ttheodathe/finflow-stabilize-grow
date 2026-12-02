import { appendFile, readFile } from "node:fs/promises";

const CALENDAR_PATH = "content/operations/editorial-calendar/publishing-schedule.json";

export function localDateInTimeZone(now, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function getScheduleDecision({ calendar, eventName, now = new Date() }) {
  if (eventName === "workflow_dispatch") {
    return { run: true, reason: "manual-dispatch", publishDate: "", expectedSlug: "" };
  }
  if (eventName !== "schedule") {
    return { run: false, reason: "unsupported-event", publishDate: "", expectedSlug: "" };
  }

  const timeZone = calendar?.period?.timeZone;
  const start = calendar?.period?.start;
  const end = calendar?.period?.end;
  if (timeZone !== "Africa/Kigali" || !/^\d{4}-\d{2}-\d{2}$/.test(start || "") ||
      !/^\d{4}-\d{2}-\d{2}$/.test(end || "")) {
    throw new Error("Publication calendar period or timezone is invalid.");
  }

  const publishDate = localDateInTimeZone(now, timeZone);
  if (publishDate < start || publishDate > end) {
    return { run: false, reason: "outside-calendar-window", publishDate, expectedSlug: "" };
  }

  const matches = (calendar.releaseSlots || []).filter((slot) => slot.date === publishDate);
  if (matches.length > 1) throw new Error(`Multiple publication slots exist for ${publishDate}.`);
  if (matches.length === 0) {
    return { run: false, reason: "not-a-release-date", publishDate, expectedSlug: "" };
  }

  const slot = matches[0];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slot.slug || "")) {
    throw new Error(`Publication slot for ${publishDate} has an invalid slug.`);
  }
  if (slot.operation !== "EXISTING_ARTICLE_UPDATE") {
    throw new Error(`Unsupported publication operation for ${publishDate}.`);
  }

  return {
    run: true,
    reason: "scheduled-release-date",
    publishDate,
    expectedSlug: slot.slug,
  };
}

async function main() {
  const calendar = JSON.parse(await readFile(CALENDAR_PATH, "utf8"));
  const decision = getScheduleDecision({
    calendar,
    eventName: process.env.GITHUB_EVENT_NAME || "",
    now: new Date(),
  });

  const output = [
    `run=${decision.run}`,
    `reason=${decision.reason}`,
    `publish_date=${decision.publishDate}`,
    `expected_slug=${decision.expectedSlug}`,
  ].join("\n") + "\n";

  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, output, "utf8");
  } else {
    process.stdout.write(output);
  }
  if (decision.run) {
    console.log(`Publication gate open: ${decision.reason}; date=${decision.publishDate || "manual"}; slug=${decision.expectedSlug || "approval queue"}.`);
  } else {
    console.log(`Publication gate closed: ${decision.reason}.`);
  }
}

if (import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  await main();
}
