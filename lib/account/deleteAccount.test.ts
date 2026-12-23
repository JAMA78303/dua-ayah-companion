import { describe, expect, it, vi } from "vitest";

import { deleteAccount } from "@/lib/account/deleteAccount";

function setup({ admin = false, customer = null as string | null, failing = "" } = {}) {
  const steps: string[] = [];
  const client = {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: table === "admin_users" ? (admin ? { id: "u1" } : null) : { stripe_customer_id: customer },
            error: failing === table ? { message: "down" } : null,
          }),
        }),
      }),
      delete: () => ({
        eq: async (column: string, value: string) => {
          steps.push(`${table}:${column}=${value}`);
          return { error: failing === table ? { message: "down" } : null };
        },
      }),
    }),
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          steps.push(`user:${id}`);
          return { error: null };
        },
      },
    },
  };
  return { client: client as never, steps };
}
const stripeWith = (del: () => Promise<unknown>) => ({ customers: { del } }) as never;

describe("deleteAccount", () => {
  it("removes what wouldn't go with the account, then the account", async () => {
    const { client, steps } = setup();
    expect(await deleteAccount(client, null, "u1")).toEqual({ ok: true });
    expect(steps).toEqual(["push_subscriptions:user_id=u1", "resonance_feedback:user_id=u1", "user:u1"]);
  });

  it("cancels the subscription first, and deletes nothing if that fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { client, steps } = setup({ customer: "cus_1" });
    expect((await deleteAccount(client, stripeWith(() => Promise.reject(new Error("offline"))), "u1")).ok).toBe(false);
    expect((await deleteAccount(client, null, "u1")).ok).toBe(false);
    expect(steps).toEqual([]);
    const del = vi.fn().mockResolvedValue({ deleted: true });
    expect((await deleteAccount(client, stripeWith(del), "u1")).ok).toBe(true);
    expect(del).toHaveBeenCalledWith("cus_1");
  });

  it("carries on when Stripe already deleted the customer (a second try)", async () => {
    const { client } = setup({ customer: "cus_1" });
    const missing = Object.assign(new Error("No such customer"), { code: "resource_missing" });
    expect(await deleteAccount(client, stripeWith(() => Promise.reject(missing)), "u1")).toEqual({ ok: true });
  });

  it("keeps the account if anything before it fails, and never deletes a reviewer", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const options of [{ failing: "push_subscriptions" }, { failing: "admin_users" }, { failing: "profiles" }, { admin: true }]) {
      const { client, steps } = setup(options);
      expect((await deleteAccount(client, null, "u1")).ok).toBe(false);
      expect(steps).not.toContain("user:u1");
    }
  });
});
