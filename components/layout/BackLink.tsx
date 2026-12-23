import Link from "next/link";

/** The one back link used at the top of every inner page. The padding gives it a full-size tap area. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="-ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 text-[13px] font-bold text-[var(--accent-primary)] hover:opacity-80">
      {`← ${label}`}
    </Link>
  );
}
