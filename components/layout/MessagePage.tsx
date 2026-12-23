import type { ReactNode } from "react";

import { StarMark } from "@/components/brand/StarMark";

/** Shared pill styles for the actions on a message page. */
export const messageActionClass =
  "flex min-h-12 items-center justify-center rounded-full bg-[var(--accent-primary)] px-7 text-sm font-bold text-[var(--on-accent-text)] transition hover:opacity-90";

/** A full page with one message: not found, something failed, nothing here yet. */
export function MessagePage({ title, children, action }: { title: string; children: ReactNode; action: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-5 py-14 text-center">
      <StarMark size={52} />
      <h1 className="font-playfair text-[32px] font-semibold leading-tight text-[var(--text-primary)]">{title}</h1>
      <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">{children}</p>
      <div className="mt-2 flex flex-col items-center gap-2">{action}</div>
    </main>
  );
}
