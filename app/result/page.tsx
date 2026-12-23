import Link from "next/link";

import { MessagePage, messageActionClass } from "@/components/layout/MessagePage";
import { BackLink } from "@/components/layout/BackLink";
import { AyahCard } from "@/components/AyahCard";
import { SunnahDuaCard } from "@/components/duas/SunnahDuaCard";
import {
  fetchPairingById,
  fetchPairingByVerseKey,
  fetchPairingsForCategory,
} from "@/lib/content/fetchPairings";
import { fetchApprovedSunnahDuas, pickSunnahDuas } from "@/lib/content/sunnahDuas";
import { getSurahName } from "@/lib/quran/surahNames";
import { fetchAyahFromQF } from "@/lib/quranFoundation/fetchAyah";
import { ayahKey } from "@/lib/saves/contentKeys";
import { isEmotionCategory } from "@/types/emotions";

interface ResultPageProps {
  searchParams: Promise<{ category?: string; pairingId?: string; verseKey?: string }>;
}

const VERSE_REFLECTION_PROMPTS = [
  "What is Allah saying to you in this ayah?",
  "How does this verse meet you where you are right now?",
  "What would it look like to carry this ayah with you today?",
];

export default async function ResultPage({ searchParams }: ResultPageProps) {
  const params = await searchParams;
  const category = params.category;
  const pairingId = params.pairingId;
  const verseKey = params.verseKey;

  if (verseKey) {
    const parts = verseKey.split(":");
    const surah = Number(parts[0]);
    const ayahNumber = Number(parts[1]);

    if (!Number.isFinite(surah) || !Number.isFinite(ayahNumber)) {
      return (
        <MessagePage
          title="We couldn&apos;t find that ayah"
          action={
            <Link href="/quran" className={messageActionClass}>
              Open the Qur&apos;an
            </Link>
          }
        >
          Choose a surah and open it from there.
        </MessagePage>
      );
    }

    const existing = await fetchPairingByVerseKey(verseKey);
    const qf = await fetchAyahFromQF(surah, ayahNumber);

    if (!existing && !qf?.textUthmani && !qf?.translation) {
      return (
        <MessagePage
          title="This ayah didn&apos;t load"
          action={
            <Link href={`/quran/${surah}`} className={messageActionClass}>
              Open the surah
            </Link>
          }
        >
          Please try again shortly, or read it in its surah.
        </MessagePage>
      );
    }

    const pairing = existing ?? {
      id: `verse-${surah}-${ayahNumber}`,
      surah,
      ayah_number: ayahNumber,
      arabic_text: qf?.textUthmani ?? "",
      translation: qf?.translation ?? "",
      tafsir_summary: qf?.tafsirText?.slice(0, 400) ?? `Reflect on ${getSurahName(surah)} ${ayahNumber}.`,
      reflection_prompts: VERSE_REFLECTION_PROMPTS,
      prophetic_story: null,
      prophet_name: null,
      tone_tag: "comfort" as const,
      dua_text: qf?.textUthmani ?? qf?.translation ?? "",
      dua_transliteration: null,
      dua_translation: qf?.translation ?? "",
    };

    const arabicText = qf?.textUthmani ?? pairing.arabic_text;
    const translation = qf?.translation ?? pairing.translation;

    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 md:px-8">
        <BackLink href={`/quran/${surah}`} label={getSurahName(surah)} />
        <p className="text-xs text-[var(--text-secondary)]">
          Reflecting on {getSurahName(surah)} · Ayah {ayahNumber}
        </p>
        <AyahCard
          pairingId={pairing.id}
          surah={pairing.surah}
          ayahNumber={pairing.ayah_number}
          journalContentKey={ayahKey(surah, ayahNumber)}
          arabicText={arabicText}
          translation={translation}
          tafsirSummary={pairing.tafsir_summary}
          reflectionPrompts={pairing.reflection_prompts}
          propheticStory={pairing.prophetic_story}
          prophetName={pairing.prophet_name}
          duaText={pairing.dua_text}
          duaTransliteration={pairing.dua_transliteration}
          duaTranslation={pairing.dua_translation}
          toneTag={pairing.tone_tag}
          feeling={"emotion_category" in pairing ? pairing.emotion_category : null}
          sourceType={pairing.source_type}
          hadithSource={pairing.hadith_source}
          duaSourceKey={existing?.dua_verse_key ?? null}
          qfTafsirLong={qf?.tafsirText ?? null}
          qfAudio={qf?.audio ?? null}
        qfWords={qf?.textUthmani ? qf.words : null}
        />
      </main>
    );
  }

  if (pairingId) {
    const pairing = await fetchPairingById(pairingId);
    if (!pairing) {
      return (
        <MessagePage
          title="This reflection didn&apos;t load"
          action={
            <Link href="/discover" className={messageActionClass}>
              Go to Discover
            </Link>
          }
        >
          It may still be under review. You can start again from Discover.
        </MessagePage>
      );
    }

    const qf = await fetchAyahFromQF(pairing.surah, pairing.ayah_number);
    const arabicText = qf?.textUthmani ?? pairing.arabic_text;
    const translation = qf?.translation ?? pairing.translation;

    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 md:px-8">
        <BackLink href="/discover" label="Discover" />
        <AyahCard
          pairingId={pairing.id}
          surah={pairing.surah}
          ayahNumber={pairing.ayah_number}
          arabicText={arabicText}
          translation={translation}
          tafsirSummary={pairing.tafsir_summary}
          reflectionPrompts={pairing.reflection_prompts}
          propheticStory={pairing.prophetic_story}
          prophetName={pairing.prophet_name}
          duaText={pairing.dua_text}
          duaTransliteration={pairing.dua_transliteration}
          duaTranslation={pairing.dua_translation}
          toneTag={pairing.tone_tag}
          feeling={pairing.emotion_category ?? null}
          sourceType={pairing.source_type}
          hadithSource={pairing.hadith_source}
          duaSourceKey={pairing.dua_verse_key}
          qfTafsirLong={qf?.tafsirText ?? null}
          qfAudio={qf?.audio ?? null}
        qfWords={qf?.textUthmani ? qf.words : null}
        />
      </main>
    );
  }

  if (!category || !isEmotionCategory(category)) {
    return (
      <MessagePage
          title="What are you feeling?"
          action={
            <Link href="/discover" className={messageActionClass}>
              Go to Discover
            </Link>
          }
        >
          Choose a feeling on Discover to receive an ayah for it.
        </MessagePage>
    );
  }

  const [pairing, sunnahDuas] = await Promise.all([fetchPairingsForCategory(category), fetchApprovedSunnahDuas(category)]);

  if (!pairing && sunnahDuas.length === 0) {
    return (
      <MessagePage
          title="Nothing here yet"
          action={
            <Link href="/discover" className={messageActionClass}>
              Choose another feeling
            </Link>
          }
        >
          Ayat and duas for this feeling are still being reviewed. Please try another one for now.
        </MessagePage>
    );
  }

  const qf = pairing ? await fetchAyahFromQF(pairing.surah, pairing.ayah_number) : null;
  const shownDuas = pickSunnahDuas(sunnahDuas, 3);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 md:px-8">
      <BackLink href="/discover" label="Discover" />
      {pairing ? (
      <AyahCard
        pairingId={pairing.id}
        surah={pairing.surah}
        ayahNumber={pairing.ayah_number}
        arabicText={qf?.textUthmani ?? pairing.arabic_text}
        translation={qf?.translation ?? pairing.translation}
        tafsirSummary={pairing.tafsir_summary}
        reflectionPrompts={pairing.reflection_prompts}
        propheticStory={pairing.prophetic_story}
        prophetName={pairing.prophet_name}
        duaText={pairing.dua_text}
        duaTransliteration={pairing.dua_transliteration}
        duaTranslation={pairing.dua_translation}
        toneTag={pairing.tone_tag}
          feeling={pairing.emotion_category ?? null}
        sourceType={pairing.source_type}
        hadithSource={pairing.hadith_source}
        duaSourceKey={pairing.dua_verse_key}
        qfTafsirLong={qf?.tafsirText ?? null}
        qfAudio={qf?.audio ?? null}
        qfWords={qf?.textUthmani ? qf.words : null}
      />
      ) : null}

      {shownDuas.length > 0 ? (
        <section aria-labelledby="sunnah-duas-heading" className="space-y-4">
          <h2 id="sunnah-duas-heading" className="font-playfair text-[22px] font-semibold text-[var(--text-primary)]">
            Duas from the Sunnah
          </h2>
          {shownDuas.map((dua) => (
            <SunnahDuaCard key={dua.id} dua={dua} showSituation />
          ))}
          {sunnahDuas.length > shownDuas.length ? (
            <Link href={`/duas?feeling=${category}`} className="flex min-h-11 items-center text-sm font-bold text-[var(--accent-primary)] hover:opacity-80">
              {`All ${sunnahDuas.length} duas for ${category} →`}
            </Link>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
