import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { ChristmasOfferBanner } from "@/components/ChristmasOfferBanner";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { captureReferralFromUrl } from "@/lib/referral";
import {
  consumeOAuthSignupAttempt,
  trackEvent,
  trackEventOnce,
  wasAccountCreatedDuringAttempt,
} from "@/lib/analytics";
const FinFlowGuide = lazy(() =>
  import("@/components/FinFlowGuide").then((m) => ({ default: m.FinFlowGuide })),
);

// Not needed for first paint: loaded after the page is interactive so they stay
// out of the initial JavaScript that every visitor downloads.
const Analytics = lazy(() =>
  import("@vercel/analytics/react").then((m) => ({ default: m.Analytics })),
);
const SpeedInsights = lazy(() =>
  import("@vercel/speed-insights/react").then((m) => ({ default: m.SpeedInsights })),
);

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FinFlow Track — Accounting & Financial Management for Small Businesses" },
      {
        name: "description",
        content:
          "Accounting and financial management for freelancers, startups, NGOs, and small businesses. Create invoices, track expenses, and review financial reports. Start with the Free plan.",
      },
      { name: "author", content: "FinFlow Track" },
      {
        property: "og:title",
        content: "FinFlow Track — Accounting & Financial Management for Small Businesses",
      },
      {
        property: "og:description",
        content:
          "Accounting and financial management for freelancers, startups, NGOs, and small businesses. Create invoices, track expenses, and review financial reports. Start with the Free plan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "FinFlow Track — Accounting & Financial Management for Small Businesses",
      },
      {
        name: "twitter:description",
        content:
          "Accounting and financial management for freelancers, startups, NGOs, and small businesses. Create invoices, track expenses, and review financial reports. Start with the Free plan.",
      },
      {
        property: "og:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/KejLjbxTBUejhiLW6UCHkKwwaTT2/social-images/social-1784143006384-favicon.webp",
      },
      {
        name: "twitter:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/KejLjbxTBUejhiLW6UCHkKwwaTT2/social-images/social-1784143006384-favicon.webp",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
    ],
    scripts: [
      {
        // Load the Inter web font WITHOUT blocking first paint. A static
        // <link rel="stylesheet"> to Google Fonts is render-blocking (two
        // cross-origin round trips), which delays FCP/LCP on slow mobile
        // connections. A dynamically inserted stylesheet is not
        // render-blocking. display=optional avoids a late font swap that
        // re-renders the headline (the system font is used on a cold first
        // visit; Inter is used once cached).
        children: `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=optional';document.head.appendChild(l);})();`,
      },
      {
        // Google Analytics loads after the page's load event + browser idle time,
        // so it does not compete with first paint. Early gtag() calls are queued in
        // dataLayer and sent when the script arrives.
        children: `window.addEventListener('load',function(){var g=function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-XKQYZKSJ08';document.head.appendChild(s)};if('requestIdleCallback' in window){requestIdleCallback(g,{timeout:2000})}else{setTimeout(g,1000)}});`,
      },
      {
        children: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-XKQYZKSJ08');
        `,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  // Route pattern (for example "/blog_/$slug") so Vercel Speed Insights can group real-user
  // scores per page instead of showing every visit as "Unknown".
  const speedRoute = useRouterState({
    select: (s) => s.matches[s.matches.length - 1]?.routeId,
  });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isPublicPage = !/^\/(auth|dashboard|app|onboarding|settings)(\/|$)/.test(pathname);

  const [deferredReady, setDeferredReady] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const go = () => setDeferredReady(true);
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(go, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(go, 1500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setIsAuthenticated(Boolean(data.session));
        setAuthChecked(true);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(Boolean(session));
      setAuthChecked(true);
      if (event === "SIGNED_IN" && window.location.pathname === "/auth") {
        const provider = session?.user?.app_metadata?.provider;
        if (typeof provider === "string" && provider !== "email") {
          const mode =
            new URLSearchParams(window.location.search).get("mode") === "signup"
              ? "signup"
              : "login";
          trackEvent("auth_completed", { method: provider, mode });

          // A signup-mode callback may belong to an existing account. Only
          // count it when Supabase says the account was created during the
          // OAuth attempt recorded before the redirect.
          const startedAt = consumeOAuthSignupAttempt();
          const createdProviderIdentity = session?.user?.identities?.some(
            (identity) => identity.provider === provider,
          );
          if (
            mode === "signup" &&
            session?.user &&
            createdProviderIdentity &&
            wasAccountCreatedDuringAttempt(session.user.created_at, startedAt)
          ) {
            trackEventOnce("sign_up", session.user.id, { method: provider });
          }
        }
      }
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        router.invalidate();
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [router]);

  // Partner & Referral module: capture ?ref= once per page load, same spot
  // GA4 is wired up. No-ops if there's no ref param.
  useEffect(() => {
    captureReferralFromUrl();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {authChecked && !isAuthenticated && !pathname.startsWith("/api") && (
        <ChristmasOfferBanner />
      )}
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      {deferredReady && isPublicPage && (
        <Suspense fallback={null}>
          <FinFlowGuide pathname={pathname} />
        </Suspense>
      )}
      {/* Toaster stays eager so a toast fired right after load is never dropped. */}
      <Toaster />
      {deferredReady && (
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights route={speedRoute} />
        </Suspense>
      )}
    </QueryClientProvider>
  );
}
