import Link from "next/link";

import { SavedOnDevice } from "@/components/saved/SavedOnDevice";
import { SavedSignedIn } from "@/components/saved/SavedSignedIn";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/layout/PageHeader";

export default async function SavedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-5 py-6 md:px-8">
        <PageHeader eyebrow="On this device" title="Saved" back={{ href: "/you", label: "You" }} />
        <section className="card-elevated space-y-4 bg-[color-mix(in_srgb,var(--gold)_10%,var(--card-bg))] p-5">
          <div className="space-y-1">
            <h2 className="font-playfair text-xl font-semibold text-[var(--text-primary)]">Sign in to save</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Saves are kept in your account, so they&apos;re on every device. Anything this device remembers is below.
            </p>
          </div>
          <Link
            href="/login?next=/saved"
            className="flex min-h-11 items-center justify-center rounded-full bg-[var(--accent-primary)] px-4 text-sm font-bold text-[var(--on-accent-text)] transition hover:opacity-90"
          >
            Sign in
          </Link>
        </section>
        <SavedOnDevice />
      </main>
    );
  }

  return <SavedSignedIn userId={user.id} />;
}
