import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { ResetPasswordClient } from "./ResetPasswordClient";

export const metadata: Metadata = {
  title: "Choose a new password · Dua & Ayah Companion",
  // The address can carry a one-time token: never pass it on to another site.
  referrer: "no-referrer",
  robots: { index: false },
};

/**
 * Reached two ways:
 *  - ?token_hash=… straight from the email (works in any browser or device; see SETUP.md for the template)
 *  - already signed in by /auth/callback (Supabase's default email, same browser only)
 */
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token_hash?: string | string[] }> }) {
  const { token_hash: raw } = await searchParams;
  const tokenHash = typeof raw === "string" && raw ? raw : null;
  if (!tokenHash) {
    const {
      data: { user },
    } = await (await createClient()).auth.getUser();
    if (!user) redirect("/forgot-password?reason=expired");
  }
  return <ResetPasswordClient tokenHash={tokenHash} />;
}
