import { describe, expect, it } from "vitest";

import { lastReadHref, parseLastRead, parseStartAyah } from "./lastRead";

describe("last read position", () => {
  it("reads a saved position", () => {
    expect(parseLastRead(JSON.stringify({ surah: 2, ayah: 255, at: 1 }))).toEqual({ surah: 2, ayah: 255, at: 1 });
  });

  it("ignores missing or broken values", () => {
    expect(parseLastRead(null)).toBeNull();
    expect(parseLastRead("not json")).toBeNull();
    expect(parseLastRead(JSON.stringify({ surah: 115, ayah: 1, at: 1 }))).toBeNull();
    expect(parseLastRead(JSON.stringify({ surah: 2, ayah: 0, at: 1 }))).toBeNull();
    expect(parseLastRead(JSON.stringify({ surah: "2", ayah: 5, at: 1 }))).toBeNull();
  });

  it("links to the ayah, or the top of the surah for ayah 1", () => {
    expect(lastReadHref({ surah: 2, ayah: 255 })).toBe("/quran/2?ayah=255");
    expect(lastReadHref({ surah: 18, ayah: 1 })).toBe("/quran/18");
  });

  it("accepts only a real ayah to start from", () => {
    expect(parseStartAyah("255", 286)).toBe(255);
    expect(parseStartAyah("300", 286)).toBeNull();
    expect(parseStartAyah("1", 286)).toBeNull();
    expect(parseStartAyah("abc", 286)).toBeNull();
    expect(parseStartAyah(undefined, 286)).toBeNull();
    expect(parseStartAyah(["40", "50"], 286)).toBe(40);
  });
});
