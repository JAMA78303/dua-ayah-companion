import type { ReactNode } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/content/site";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-6 md:px-8">
      <PageHeader eyebrow={`Last updated ${LEGAL_UPDATED}`} title={title} back={{ href: "/you", label: "You" }}>
        <p className="pt-1 text-[15px] leading-relaxed text-[var(--text-secondary)]">{intro}</p>
      </PageHeader>
      {children}
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 text-[15px] leading-7 text-[var(--text-primary)] [&_a]:font-bold [&_a]:text-[var(--accent-primary)] [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
      <h2 className="font-playfair text-[22px] font-semibold leading-tight">{title}</h2>
      {children}
    </section>
  );
}

export function ContactLine() {
  return CONTACT_EMAIL ? (
    <p>
      Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  ) : (
    <p>Our contact address will be listed here.</p>
  );
}
