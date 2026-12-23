"use client";

import Link from "next/link";
import { useEffect } from "react";

import { MessagePage, messageActionClass } from "@/components/layout/MessagePage";

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      title="This page didn't load"
      action={
        <>
          <button type="button" onClick={() => unstable_retry()} className={messageActionClass}>
            Try again
          </button>
          <Link href="/discover" className="inline-flex min-h-11 items-center px-4 text-sm font-bold text-[var(--accent-primary)]">
            Go to Discover
          </Link>
        </>
      }
    >
      Something went wrong on our side. Try again in a moment.
    </MessagePage>
  );
}
