import type { ReactNode } from "react";

import { BackLink } from "@/components/layout/BackLink";

interface PageHeaderProps {
  /** Small teal label above the title, e.g. "Your private space". */
  eyebrow: string;
  title: string;
  /** The Arabic name, set opposite the title on the same line. */
  arabic?: string;
  /** Optional link back, e.g. to the Library. */
  back?: { href: string; label: string };
  children?: ReactNode;
}

/** The redesign's page header: a small uppercase label over a Cormorant title. */
export function PageHeader({ eyebrow, title, arabic, back, children }: PageHeaderProps) {
  return (
    <header className="space-y-1">
      {back ? <BackLink href={back.href} label={back.label} /> : null}
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-primary)]">{eyebrow}</p>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-playfair text-[32px] font-semibold leading-tight text-[var(--text-primary)]">{title}</h1>
        {arabic ? (
          <p dir="rtl" lang="ar" className="font-scheherazade shrink-0 text-[30px] leading-none text-[var(--text-arabic)]">
            {arabic}
          </p>
        ) : null}
      </div>
      {children}
    </header>
  );
}
