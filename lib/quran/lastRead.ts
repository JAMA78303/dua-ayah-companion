/** Where the reader last was in the Qur'an, kept on this device. */
export interface LastRead {
  surah: number;
  ayah: number;
  /** Epoch ms. */
  at: number;
}

export const LAST_READ_KEY = "quran-last-read";

export function parseLastRead(raw: string | null): LastRead | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<LastRead>;
    const { surah, ayah, at } = value;
    if (
      typeof surah !== "number" ||
      typeof ayah !== "number" ||
      typeof at !== "number" ||
      !Number.isInteger(surah) ||
      !Number.isInteger(ayah) ||
      surah < 1 ||
      surah > 114 ||
      ayah < 1 ||
      ayah > 286
    ) {
      return null;
    }
    return { surah, ayah, at };
  } catch {
    return null;
  }
}

export function readLastRead(): LastRead | null {
  try {
    return parseLastRead(window.localStorage.getItem(LAST_READ_KEY));
  } catch {
    return null;
  }
}

export function saveLastRead(surah: number, ayah: number): void {
  try {
    const value: LastRead = { surah, ayah, at: Date.now() };
    window.localStorage.setItem(LAST_READ_KEY, JSON.stringify(value));
  } catch {
    /* private mode or storage full: the reader still works */
  }
}

/** Link that opens the surah at this ayah. */
export function lastReadHref({ surah, ayah }: Pick<LastRead, "surah" | "ayah">): string {
  return ayah > 1 ? `/quran/${surah}?ayah=${ayah}` : `/quran/${surah}`;
}

/** Ayah to start from, from the `ayah` search param, if it's a sensible number for this surah. */
export function parseStartAyah(raw: string | string[] | undefined, versesCount?: number): number | null {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  if (!Number.isInteger(value) || value < 2) return null;
  if (versesCount && value > versesCount) return null;
  return value;
}
