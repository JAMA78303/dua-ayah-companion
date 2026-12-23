import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";

export type DeleteAccountResult = { ok: true } | { ok: false; error: string };

const RETRY = "We couldn't delete your account. Please try again.";

/**
 * Permanently delete an account and everything tied to it. Stripe goes first: if the subscription can't be
 * cancelled we stop, so nobody is charged for an account that no longer exists. Every step can be repeated,
 * so trying again after a failure picks up where it stopped.
 */
export async function deleteAccount(admin: SupabaseClient, stripe: Stripe | null, userId: string): Promise<DeleteAccountResult> {
  const { data: reviewer, error: reviewerError } = await admin.from("admin_users").select("id").eq("id", userId).maybeSingle();
  if (reviewerError) return { ok: false, error: RETRY };
  if (reviewer) return { ok: false, error: "This account reviews the app's content, so it can't be deleted here." };

  const { data: profile, error: profileError } = await admin.from("profiles").select("stripe_customer_id").eq("id", userId).maybeSingle();
  if (profileError) return { ok: false, error: RETRY };
  const customerId = profile?.stripe_customer_id as string | null | undefined;
  if (customerId) {
    if (!stripe) return { ok: false, error: "We couldn't reach the payment service to cancel your subscription. Please try again later." };
    try {
      // Deleting the customer also cancels their subscriptions straight away.
      await stripe.customers.del(customerId);
    } catch (error) {
      if ((error as { code?: string }).code !== "resource_missing") {
        console.error("[account/delete] stripe", error);
        return { ok: false, error: "We couldn't cancel your subscription, so your account hasn't been deleted. Please try again." };
      }
    }
  }

  // These two don't disappear with the account; saves, journal, duas and the profile do (ON DELETE CASCADE).
  for (const table of ["push_subscriptions", "resonance_feedback"]) {
    const { error } = await admin.from(table).delete().eq("user_id", userId);
    if (error) {
      console.error("[account/delete]", table, error);
      return { ok: false, error: RETRY };
    }
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    console.error("[account/delete] user", error);
    return { ok: false, error: RETRY };
  }
  return { ok: true };
}
