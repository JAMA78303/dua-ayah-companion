"use server";

import { deleteAccount, type DeleteAccountResult } from "@/lib/account/deleteAccount";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Delete the signed-in person's own account. The id only ever comes from their session. */
export async function deleteMyAccount(confirmation: string): Promise<DeleteAccountResult> {
  if (typeof confirmation !== "string" || confirmation.trim().toUpperCase() !== "DELETE") {
    return { ok: false, error: "Type DELETE to confirm." };
  }
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again, then delete your account." };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Accounts can't be deleted right now. Please try again later." };
  return deleteAccount(admin, getStripe(), user.id);
}
