import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  clearPendingVerificationEmail,
  getPendingVerificationEmail,
} from "@/lib/auth-flow";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { MailCheck, Loader2 } from "lucide-react";

export const Route = createFileRoute("/verify-email")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Verify your email — FinFlow Track" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const [email, setEmail] = useState<string | null>(() => getPendingVerificationEmail());
  const navigate = useNavigate();
  const [checkError, setCheckError] = useState("");
  const [checkAttempt, setCheckAttempt] = useState(0);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Poll for verification and route forward once confirmed.
  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error && error.name !== "AuthSessionMissingError") throw error;
        if (cancelled) return;
        if (data.user?.email_confirmed_at) {
          clearPendingVerificationEmail();
          setEmail(null);
          navigate({ to: "/onboarding", replace: true });
        } else {
          setCheckError("");
        }
      } catch (error) {
        if (!cancelled) {
          console.error("[auth] Verification status check failed:", error);
          setCheckError("We couldn't check your verification status. We'll try again automatically.");
        }
      }
    }
    check();
    const interval = setInterval(check, 6000);
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "USER_UPDATED") void check();
    });
    return () => {
      cancelled = true;
      clearInterval(interval);
      sub.subscription.unsubscribe();
    };
  }, [navigate, checkAttempt]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  async function resend() {
    if (!email || resending || resendCooldown > 0) return;
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) throw error;
      setResendCooldown(60);
      toast.success("If this address can receive a verification email, a new link will arrive shortly.");
    } catch (error) {
      console.error("[auth] Verification email resend failed:", error);
      toast.error("We couldn't resend the email right now. Try signing in or requesting a password reset.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center bg-card border rounded-2xl shadow-elevated p-5 sm:p-8">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <MailCheck className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Check your inbox</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {email
            ? `If ${email} can be registered, a verification link will arrive in that inbox.`
            : "Check the inbox for the address you entered for a verification link."}{" "}
          Check your spam folder too. This page will continue automatically once verified.
        </p>
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mb-2">
          <Loader2 className="h-3 w-3 animate-spin" /> Waiting for verification…
        </div>
        {checkError && (
          <p role="status" className="mb-4 text-xs text-muted-foreground">
            {checkError}
          </p>
        )}
        <Button
          type="button"
          variant="ghost"
          onClick={() => setCheckAttempt((attempt) => attempt + 1)}
          className="mb-4"
        >
          Check again
        </Button>
        <div className="flex flex-col gap-2">
          <Button onClick={resend} disabled={resending || resendCooldown > 0 || !email} variant="outline">
            {resending ? "Sending…" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend verification email"}
          </Button>
          <Link
            to="/auth"
            search={{ mode: "login" }}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}