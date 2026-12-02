import { notFound } from "next/navigation";

import { QuranSurahReader } from "@/components/quran/QuranSurahReader";
import { parseStartAyah } from "@/lib/quran/lastRead";
import { VERSE_COUNTS } from "@/lib/quran/verseCounts";
import { fetchQfChapters } from "@/lib/quranFoundation/chapters";

interface SurahPageProps {
  params: Promise<{ surahNumber: string }>;
  searchParams: Promise<{ ayah?: string | string[] }>;
}

export default async function SurahPage({ params, searchParams }: SurahPageProps) {
  const { surahNumber: surahParam } = await params;
  const { ayah } = await searchParams;
  const surahNumber = Number(surahParam);

  if (!Number.isFinite(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    notFound();
  }

  const chapters = await fetchQfChapters();
  const chapterMeta = chapters.find((c) => c.id === surahNumber) ?? null;
  const startAyah = parseStartAyah(ayah, VERSE_COUNTS[surahNumber - 1]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-6 md:px-8">
      <QuranSurahReader surahNumber={surahNumber} chapterMeta={chapterMeta} startAyah={startAyah} />
    </main>
  );
}
