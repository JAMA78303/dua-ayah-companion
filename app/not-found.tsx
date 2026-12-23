import type { Metadata } from "next";
import Link from "next/link";

import { MessagePage, messageActionClass } from "@/components/layout/MessagePage";

export const metadata: Metadata = { title: "Page not found · Dua & Ayah Companion" };

export default function NotFound() {
  return (
    <MessagePage
      title="We couldn't find that page"
      action={
        <Link href="/discover" className={messageActionClass}>
          Go to Discover
        </Link>
      }
    >
      It may have moved, or it may still be under review.
    </MessagePage>
  );
}
