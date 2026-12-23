import type { Metadata } from "next";

import { DeleteAccountForm } from "@/components/account/DeleteAccountForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Delete your account · Dua & Ayah Companion" };

export default async function DeleteAccountPage() {
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5 px-5 py-6 md:px-8">
      <PageHeader eyebrow={user?.email ?? "Your account"} title="Delete your account" back={{ href: "/you", label: "You" }} />
      <section className="card-elevated space-y-3 p-5 text-sm leading-relaxed text-[var(--text-primary)]">
        <p>This permanently deletes your account and:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>your saves</li>
          <li>your journal</li>
          <li>your personal duas and their reminders</li>
          <li>your answers to &ldquo;Did this meet what you&apos;re feeling?&rdquo;</li>
          <li>your Supporter subscription, which ends straight away</li>
        </ul>
        <p className="font-bold">It can&apos;t be undone, and we can&apos;t recover anything afterwards.</p>
      </section>
      <DeleteAccountForm />
    </main>
  );
}
