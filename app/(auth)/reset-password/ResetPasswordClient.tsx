"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";

import { AuthError, AuthField, AuthHeading, authPrimaryButton } from "@/components/auth/AuthParts";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordClient({ tokenHash }: { tokenHash: string | null }) {
  const router = useRouter();
  /** The emailed token works once, so it's only spent on submit (mail scanners open links) and never twice. */
  const verifiedRef = useRef(tokenHash === null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (password !== confirm) return setError("Those passwords don’t match. Type them again.");
    setBusy(true);
    try {
      const supabase = createClient();
      if (!verifiedRef.current) {
        const { error: tokenError } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash! });
        if (tokenError) {
          // A dropped connection leaves the token unused, so let them try again.
          if (!tokenError.status || tokenError.status >= 500) setError("We couldn’t save your password. Please try again.");
          else router.replace("/forgot-password?reason=expired");
          return;
        }
        verifiedRef.current = true;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(
          updateError.code === "same_password"
            ? "That’s your current password. Choose a different one."
            : updateError.code === "weak_password"
              ? "That password is too easy to guess. Try a longer one."
              : "We couldn’t save your password. Please try again.",
        );
        return;
      }
      // Whoever else was signed in with the old password is signed out.
      await supabase.auth.signOut({ scope: "others" });
      router.replace("/you");
      router.refresh();
    } catch {
      setError("We couldn’t save your password. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pb-8 pt-10">
      <AuthHeading title="Choose a new password">You&apos;ll be signed in here, and signed out on your other devices.</AuthHeading>
      <form onSubmit={(ev) => void onSubmit(ev)} className="space-y-3">
        {error ? <AuthError>{error}</AuthError> : null}
        <AuthField
          id="new-password"
          label="New password"
          placeholder="New password · 8+ characters"
          Icon={LockKeyhole}
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
        />
        <AuthField
          id="new-password-confirm"
          label="Confirm new password"
          Icon={LockKeyhole}
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(ev) => setConfirm(ev.target.value)}
        />
        <button type="submit" disabled={busy} className={authPrimaryButton}>
          {busy ? "Saving…" : "Save new password"}
        </button>
      </form>
    </main>
  );
}
