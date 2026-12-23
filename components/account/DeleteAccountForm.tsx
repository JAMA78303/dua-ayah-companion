"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { deleteMyAccount } from "@/app/actions/account";
import { AuthError } from "@/components/auth/AuthParts";
import { clearDeviceAfterDeletion } from "@/lib/auth/signOut";

export function DeleteAccountForm() {
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const confirmed = typed.trim().toUpperCase() === "DELETE";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await deleteMyAccount(typed);
      if (result.ok) {
        await clearDeviceAfterDeletion();
        return;
      }
      setError(result.error);
    } catch {
      setError("We couldn't delete your account. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={(ev) => void onSubmit(ev)} className="space-y-4">
      {error ? <AuthError>{error}</AuthError> : null}
      <label htmlFor="confirm-delete" className="block space-y-2 text-sm font-bold text-[var(--text-primary)]">
        <span className="block">Type DELETE to confirm</span>
        <input
          id="confirm-delete"
          value={typed}
          onChange={(ev) => setTyped(ev.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="min-h-12 w-full rounded-[18px] border border-[var(--border)] bg-[var(--input-bg)] px-4 text-sm font-normal text-[var(--text-primary)] outline-none focus:border-[var(--destructive)]"
        />
      </label>
      <button
        type="submit"
        disabled={!confirmed || busy}
        className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#b3373d] text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-45"
      >
        {busy ? "Deleting…" : "Delete my account"}
      </button>
      <Link href="/you" className="flex min-h-11 items-center justify-center text-sm font-bold text-[var(--accent-primary)]">
        Keep my account
      </Link>
    </form>
  );
}
