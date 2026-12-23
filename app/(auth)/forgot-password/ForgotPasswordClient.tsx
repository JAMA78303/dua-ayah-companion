"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";

import { AuthError, AuthField, AuthHeading, AuthNote, authPrimaryButton } from "@/components/auth/AuthParts";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordClient({ expired }: { expired: boolean }) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const address = email.trim();
      const { error: resetError } = await createClient().auth.resetPasswordForEmail(address, {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
      });
      if (resetError) {
        setError(
          resetError.status === 429
            ? "Too many requests just now. Wait a few minutes, then try again."
            : "We couldn’t send the email. Check the address and try again.",
        );
        return;
      }
      setSentTo(address);
    } catch {
      setError("We couldn’t send the email. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pb-8 pt-10">
      {sentTo ? (
        <>
          <AuthHeading title="Check your email">
            If there&apos;s an account for {sentTo}, a link to choose a new password is on its way.
          </AuthHeading>
          <AuthNote>It can take a few minutes. If you don&apos;t see it, look in your spam folder.</AuthNote>
          <button type="button" onClick={() => setSentTo(null)} className="min-h-11 text-sm font-bold text-[var(--accent-primary)]">
            Use a different email
          </button>
        </>
      ) : (
        <>
          <AuthHeading title="Forgot your password?">
            Enter the email you signed up with and we&apos;ll send you a link to choose a new one.
          </AuthHeading>
          {expired ? <AuthNote>That link has expired or was already used. Send yourself a new one.</AuthNote> : null}
          <form onSubmit={(ev) => void onSubmit(ev)} className="space-y-3">
            {error ? <AuthError>{error}</AuthError> : null}
            <AuthField
              id="reset-email"
              label="Email address"
              Icon={Mail}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
            />
            <button type="submit" disabled={busy} className={authPrimaryButton}>
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      )}
      <Link href="/login" className="inline-flex min-h-11 items-center justify-center text-sm font-bold text-[var(--accent-primary)]">
        Back to sign in
      </Link>
    </main>
  );
}
