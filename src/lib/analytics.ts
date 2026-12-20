import { supabase } from "@/integrations/supabase/client";

export const OAUTH_SIGNUP_ATTEMPT_STORAGE_KEY = "finflow:oauth-signup-attempt";

export const ARTICLE_ATTRIBUTION_STORAGE_KEY = "finflow:article-attribution";

export const FINANCE_TOOL_ATTRIBUTION_STORAGE_KEY = "finflow:finance-tool-attribution";

/** Remember a non-personal tool slug for signup attribution in this browser tab. */
export function rememberFinanceToolAttribution(tool: string): void {
  if (typeof window === "undefined" || !/^[a-z0-9_-]{1,80}$/.test(tool)) return;
  try {
    window.sessionStorage.setItem(
      FINANCE_TOOL_ATTRIBUTION_STORAGE_KEY,
      JSON.stringify({ tool, recordedAt: Date.now() }),
    );
  } catch {
    // Attribution is best-effort and must never block signup.
  }
}

/** Consume recent finance-tool attribution once after a verified new signup. */
export function consumeFinanceToolAttribution(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(FINANCE_TOOL_ATTRIBUTION_STORAGE_KEY);
    window.sessionStorage.removeItem(FINANCE_TOOL_ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as { tool?: unknown; recordedAt?: unknown };
    const now = Date.now();
    if (
      typeof value.tool !== "string" ||
      !/^[a-z0-9_-]{1,80}$/.test(value.tool) ||
      typeof value.recordedAt !== "number" ||
      !Number.isFinite(value.recordedAt) ||
      value.recordedAt > now + 60_000 ||
      now - value.recordedAt > 7 * 24 * 60 * 60 * 1000
    )
      return null;
    return value.tool;
  } catch {
    return null;
  }
}

/**
 * Keep the last editorial article that sent a visitor toward signup or pricing.
 * The value is a non-personal article slug and stays in this tab's session only.
 */
export function rememberArticleAttribution(slug: string): void {
  if (typeof window === "undefined" || !/^[a-z0-9-]{1,100}$/.test(slug)) return;
  try {
    window.sessionStorage.setItem(
      ARTICLE_ATTRIBUTION_STORAGE_KEY,
      JSON.stringify({ slug, recordedAt: Date.now() }),
    );
  } catch {
    // Attribution is best-effort and must never block navigation.
  }
}

/** Consume a recent article source once, after a verified new signup. */
export function consumeArticleAttribution(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ARTICLE_ATTRIBUTION_STORAGE_KEY);
    window.sessionStorage.removeItem(ARTICLE_ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as { slug?: unknown; recordedAt?: unknown };
    const now = Date.now();
    if (
      typeof value.slug !== "string" ||
      !/^[a-z0-9-]{1,100}$/.test(value.slug) ||
      typeof value.recordedAt !== "number" ||
      !Number.isFinite(value.recordedAt) ||
      value.recordedAt > now + 60_000 ||
      now - value.recordedAt > 7 * 24 * 60 * 60 * 1000
    ) {
      return null;
    }
    return value.slug;
  } catch {
    return null;
  }
}

type AnalyticsValue = string | number | boolean;
type AnalyticsParams = Record<string, AnalyticsValue | Array<Record<string, AnalyticsValue>>>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Send privacy-conscious product events through the site's existing GA4 setup.
 * Never pass names, email addresses, account IDs, or other personal information.
 * Returns false when the GA4 queue is unavailable so callers can safely retry.
 */
export function trackEvent(eventName: string, params: AnalyticsParams = {}): boolean {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return false;
  window.gtag("event", eventName, params);
  return true;
}

/**
 * Record the start of an explicit Google signup attempt. The timestamp stays
 * in session storage and is used only to distinguish a newly created account
 * from a returning user who selected the signup tab.
 */
export function rememberOAuthSignupAttempt(): number | null {
  if (typeof window === "undefined") return null;
  const startedAt = Date.now();
  try {
    window.sessionStorage.setItem(OAUTH_SIGNUP_ATTEMPT_STORAGE_KEY, String(startedAt));
    return startedAt;
  } catch {
    return null;
  }
}

/** Clear the current tab's Google signup marker when OAuth cannot start. */
export function clearOAuthSignupAttempt(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(OAUTH_SIGNUP_ATTEMPT_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions; no signup will be counted without a marker.
  }
}

/** Consume the current tab's Google signup attempt marker exactly once. */
export function consumeOAuthSignupAttempt(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(OAUTH_SIGNUP_ATTEMPT_STORAGE_KEY);
    window.sessionStorage.removeItem(OAUTH_SIGNUP_ATTEMPT_STORAGE_KEY);
    if (!raw) return null;
    const startedAt = Number(raw);
    return Number.isFinite(startedAt) ? startedAt : null;
  } catch {
    return null;
  }
}

/**
 * Supabase's user creation timestamp is the reliable client-visible signal
 * available after OAuth. Only count a signup when the user was created during
 * this tab's explicit signup attempt. Be conservative: undercount rather than
 * turn a returning user into a false acquisition.
 */
export function wasAccountCreatedDuringAttempt(
  createdAt: string | undefined,
  startedAt: number | null,
  now = Date.now(),
): boolean {
  if (startedAt === null || !Number.isFinite(startedAt)) return false;
  const elapsed = now - startedAt;
  if (elapsed < 0 || elapsed > 30 * 60 * 1000) return false;

  const createdAtMs = Date.parse(createdAt ?? "");
  if (!Number.isFinite(createdAtMs)) return false;
  return createdAtMs >= startedAt - 2 * 60 * 1000 && createdAtMs <= now + 2 * 60 * 1000;
}

/**
 * Send a one-time event in this browser. The dedupe key stays local and is not
 * included in the GA4 payload. This is used for lifecycle milestones that
 * should not repeat when a user reloads a page.
 */
export function trackEventOnce(
  eventName: string,
  dedupeKey: string,
  params: AnalyticsParams = {},
): boolean {
  if (typeof window === "undefined") return false;
  const storageKey = `finflow_ga4_once:${eventName}:${dedupeKey}`;
  try {
    if (window.localStorage.getItem(storageKey) === "1") return true;
  } catch {
    // Continue without browser-level deduplication when storage is unavailable.
  }

  if (!trackEvent(eventName, params)) return false;
  try {
    window.localStorage.setItem(storageKey, "1");
  } catch {
    // The event was queued successfully; storage is only a best-effort safeguard.
  }
  return true;
}

/**
 * Record a successful accounting action and identify the first meaningful
 * accounting action for a company. Counts are queried after the write succeeds;
 * only the action type is sent to analytics, never financial record data.
 */
export async function trackAccountingAction(companyId: string, action: "invoice" | "expense") {
  trackEvent(action === "invoice" ? "invoice_created" : "expense_created");

  try {
    const [invoices, expenses] = await Promise.all([
      supabase
        .from("invoices")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId),
      supabase
        .from("expenses")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId),
    ]);

    if (invoices.error || expenses.error) return;
    if ((invoices.count ?? 0) + (expenses.count ?? 0) === 1) {
      trackEvent("first_value_action_completed", { action_type: action });
    }
  } catch (error) {
    // Analytics must never interrupt a successful accounting workflow.
    console.warn("[analytics] Could not determine first accounting action:", error);
  }
}
