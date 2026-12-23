import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BackLink } from "@/components/layout/BackLink";
import { SaveButton } from "@/components/SaveButton";
import { fetchProphetsOfAllah } from "@/lib/content/fetchProphetFigures";
import { PROPHET_STORIES, getProphetStory } from "@/lib/content/prophetStories";
import { getSurahName } from "@/lib/quran/surahNames";
import { prophetArabicName, prophetEnglishLabel } from "@/lib/prophets/displayNames";
import { storyKey } from "@/lib/saves/contentKeys";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PROPHET_STORIES.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const story = getProphetStory((await params).slug);
  if (!story) return {};
  return {
    title: `The story of ${prophetEnglishLabel(story.name)} · Dua & Ayah Companion`,
    description: story.intro,
  };
}

/** "7:11-18" → { label: "Al-A'raf 7:11–18", verseKey: "7:11" } */
function describeRef(ref: string) {
  const [surah, range] = ref.split(":");
  const [from] = range.split("-");
  return {
    label: `${getSurahName(Number(surah))} ${surah}:${range.replace("-", "–")}`,
    verseKey: `${surah}:${from}`,
  };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getProphetStory(slug);
  if (!story) notFound();

  const index = PROPHET_STORIES.indexOf(story);
  const previous = PROPHET_STORIES[index - 1];
  const next = PROPHET_STORIES[index + 1];
  const prophetsWithDuas = await fetchProphetsOfAllah();
  const hasDuas = prophetsWithDuas.some((figure) => figure.name === story.name);
  const label = prophetEnglishLabel(story.name);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 md:px-8">
      <BackLink href="/stories" label="Prophets" />

      <header className="space-y-3 text-center">
        <p dir="rtl" lang="ar" className="font-scheherazade text-4xl text-[var(--text-arabic)]">
          {prophetArabicName(story.name)}
        </p>
        <h1 className="font-playfair text-[32px] font-semibold leading-tight text-[var(--text-primary)]">{label}</h1>
        <p className="mx-auto max-w-prose text-sm italic leading-relaxed text-[var(--text-secondary)]">{story.intro}</p>
      </header>

      <ol className="space-y-5">
        {story.chapters.map((chapter, chapterIndex) => (
          <li key={chapter.title} id={`chapter-${chapterIndex + 1}`} className="card-elevated scroll-mt-24 space-y-3 p-5 md:p-6">
            <h2 className="flex flex-col gap-1 font-playfair text-[22px] font-semibold leading-tight text-[var(--text-primary)]">
              <span className="font-nunito text-[11px] font-bold uppercase tracking-wide text-[var(--gold-ink)]">{`Chapter ${String(chapterIndex + 1).padStart(2, "0")}`}</span>
              {chapter.title}
            </h2>
            <p className="text-[15px] leading-7 text-[var(--text-primary)]">{chapter.body}</p>
            <ul className="flex flex-wrap gap-2" aria-label="Ayat retold in this chapter">
              {chapter.refs.map((ref) => {
                const { label: refLabel, verseKey } = describeRef(ref);
                return (
                  <li key={ref}>
                    <Link
                      href={`/result?verseKey=${verseKey}`}
                      className="inline-block rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--accent-primary)] transition hover:border-[var(--accent-primary)]"
                    >
                      {refLabel}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-end">
              <SaveButton contentKey={storyKey(story.slug, chapterIndex)} compact />
            </div>
          </li>
        ))}
      </ol>

      {hasDuas ? (
        <Link
          href={`/prophets/${encodeURIComponent(story.name)}`}
          className="card-elevated block p-5 text-center transition hover:border-[var(--accent-primary)]"
        >
          <span className="text-sm font-semibold text-[var(--accent-primary)]">{`Read the duas of ${label} →`}</span>
        </Link>
      ) : null}

      <nav className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-5 text-sm" aria-label="More stories">
        {previous ? (
          <Link href={`/stories/${previous.slug}`} className="inline-flex min-h-11 items-center font-bold text-[var(--accent-primary)] hover:opacity-80">
            {`← ${previous.name}`}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/stories/${next.slug}`} className="inline-flex min-h-11 items-center font-bold text-[var(--accent-primary)] hover:opacity-80">
            {`${next.name} →`}
          </Link>
        ) : null}
      </nav>
    </main>
  );
}
