import { createFileRoute } from "@tanstack/react-router";
import { POLAR_PRODUCTS } from "@/lib/polar/config";

// The Christmas discount is attached server-side so the browser cannot change
// the discount ID or apply it to an ineligible account. The Polar discount itself
// must be configured for 90% off, repeating for three billing cycles, and expire
// after the campaign window in the Polar dashboard.
const CHRISTMAS_DISCOUNT_ID = "2d0fe138-aed2-44a5-9877-9c4b2d818027";
const CHRISTMAS_START = Date.parse("2026-12-07T00:00:00.000Z");
const CHRISTMAS_END = Date.parse("2027-01-06T00:00:00.000Z");

const ALLOWED_PRODUCT_IDS = new Set<string>(
  Object.values(POLAR_PRODUCTS).flatMap((p) => Object.values(p)),
);

export const Route = createFileRoute("/api/public/polar/checkout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { authenticate, getActiveRoleKey } = await import("@/lib/api-auth.server");
          const caller = await authenticate(request);
          if (caller instanceof Response) return caller;

          const body = await request.json().catch(() => ({}));
          const productId = typeof body?.productId === "string" ? body.productId : "";
          const companyId = typeof body?.companyId === "string" ? body.companyId : "";

          if (!ALLOWED_PRODUCT_IDS.has(productId)) {
            return Response.json({ error: "Unknown plan" }, { status: 400 });
          }
          if (!companyId) {
            return Response.json({ error: "Select or create a company first" }, { status: 400 });
          }

          const role = await getActiveRoleKey(caller.admin, caller.userId, companyId);
          if (role !== "owner" && role !== "admin") {
            return Response.json(
              { error: "Only a company owner or admin can change the plan" },
              { status: 403 },
            );
          }

          // The Christmas offer is monthly-only and for new accounts or accounts
          // currently on the Free plan. Never discount an existing paid subscription.
          const productIsMonthly =
            productId === POLAR_PRODUCTS.pro.monthly ||
            productId === POLAR_PRODUCTS.business.monthly;
          const now = Date.now();
          let christmasDiscountEligible = false;

          if (productIsMonthly && now >= CHRISTMAS_START && now < CHRISTMAS_END) {
            const { data: subscription, error: subscriptionError } = await caller.admin
              .from("subscriptions")
              .select("plan,status")
              .eq("user_id", caller.userId)
              .maybeSingle();

            if (subscriptionError) {
              console.error(
                "[polar-checkout] Christmas eligibility lookup failed:",
                subscriptionError,
              );
              return Response.json(
                { error: "We couldn't verify promotional eligibility. Please try again." },
                { status: 503 },
              );
            }

            const currentPlan = String(subscription?.plan ?? "free")
              .trim()
              .toLowerCase();
            const isFreePlan = !subscription || ["free", "basic", "trial"].includes(currentPlan);
            const isSettledSubscription =
              !subscription || ["active", "trialing"].includes(String(subscription.status));
            christmasDiscountEligible = isFreePlan && isSettledSubscription;
          }

          const { polar } = await import("@/lib/polar/server");
          const origin = new URL(request.url).origin;
          const checkout = await polar.checkouts.create({
            products: [productId],
            successUrl: `${origin}/settings?tab=billing`,
            metadata: { company_id: companyId, user_id: caller.userId },
            ...(christmasDiscountEligible
              ? {
                  discountId: CHRISTMAS_DISCOUNT_ID,
                  allowDiscountCodes: false,
                }
              : {}),
          });
          return Response.json({
            url: checkout.url,
            promotionApplied: christmasDiscountEligible,
            promotionCode: christmasDiscountEligible ? "CHRISTMAS90" : null,
          });
        } catch (err) {
          console.error("[polar-checkout] creation failed:", err);
          return Response.json({ error: "Checkout creation failed" }, { status: 500 });
        }
      },
    },
  },
});
