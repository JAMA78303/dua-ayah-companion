"use client";

import { usePathname } from "next/navigation";

export function AppFooter() {
  const pathname = usePathname();
  // The swipe feeds fill the screen; their end card carries the same ayah.
  if (pathname === "/" || pathname === "/feed") return null;

  return (
    <footer className="border-t border-[var(--border)] px-4 py-7 text-center">
      <p className="font-playfair text-[15px] italic leading-snug text-[var(--accent-primary)]">
        &ldquo;We have not sent down the Qur&apos;an to you to cause you distress&rdquo; — Ta-Ha, 2
      </p>
    </footer>
  );
}
