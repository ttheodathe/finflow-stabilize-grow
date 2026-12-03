import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const navLinks = [
  { label: "How it works", to: "/features" as const },
  { label: "Pricing", to: "/pricing" as const },
  { label: "Guides", to: "/guides" as const },
];

/**
 * Site-wide top navigation. Sticky to the top of the viewport (`sticky
 * top-0 z-50`) so it stays pinned while the page scrolls. Import this into
 * any route's component to give that page the same nav as the homepage.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setSignedIn(Boolean(session)),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" className="flex items-center gap-3" aria-label="FinFlow Track home">
          <img
            src="/logo.png"
            alt="FinFlow Track — Smart Finance. Clear Growth."
            className="h-9 w-auto max-w-[min(58vw,190px)] object-contain sm:h-10"
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {signedIn ? (
            <Button asChild size="sm" className="bg-gradient-hero shadow-glow hover:opacity-95">
              <Link to="/dashboard">Go to dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth" search={{ mode: "login" }}>
                  Sign in
                </Link>
              </Button>
              <Button asChild size="sm" className="bg-gradient-hero shadow-glow hover:opacity-95">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Get started free
                </Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex min-h-11 min-w-[5.5rem] items-center justify-center gap-2 rounded-lg border-2 border-primary bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{open ? "Close" : "Menu"}</span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-background px-4 py-3 shadow-lg sm:px-6 md:hidden"
        >
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="/#free-tools"
              className="flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-foreground hover:bg-muted"
            >
              Free tools
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {signedIn ? (
                <Button asChild size="sm" className="bg-gradient-hero">
                  <Link to="/dashboard">Go to dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/auth" search={{ mode: "login" }}>
                      Sign in
                    </Link>
                  </Button>
                  <Button asChild size="sm" className="bg-gradient-hero">
                    <Link to="/auth" search={{ mode: "signup" }}>
                      Get started free
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
