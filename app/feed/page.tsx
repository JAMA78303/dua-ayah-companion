import { BackLink } from "@/components/layout/BackLink";
import { FeedView } from "@/components/feed/FeedView";
import { fetchPairingsForFeed } from "@/lib/content/fetchPairings";
import { isEmotionCategory } from "@/types/emotions";

interface FeedPageProps {
  searchParams: Promise<{ category?: string; pairingId?: string }>;
}

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const params = await searchParams;
  const rawCategory = params.category;
  const category = rawCategory && isEmotionCategory(rawCategory) ? rawCategory : undefined;
  const pairingId = params.pairingId;
  const initialPage = await fetchPairingsForFeed({ category, limit: 20, offset: 0 });

  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-[var(--border)] px-5">
        <div className="mx-auto flex h-12 w-full max-w-3xl items-center justify-between">
          <BackLink href="/discover" label="Discover" />
          <h1 className="font-playfair text-lg font-semibold capitalize text-[var(--text-primary)]">{category ?? "Explore"}</h1>
        </div>
      </header>
      <FeedView
        initialPairings={initialPage.pairings}
        initialNextOffset={initialPage.nextOffset}
        initialHasMore={initialPage.hasMore}
        initialCategory={category}
        startAtId={pairingId}
      />
    </main>
  );
}
