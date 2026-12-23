import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  normalizeThemeId,
  type ThemeId,
} from "@/types/theme";

export function applyThemeToDocument(theme: ThemeId) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  // The phone's status bar takes the page colour, so it doesn't sit as a teal strip above a dark theme.
  const background = getComputedStyle(document.documentElement).getPropertyValue("--bg-base").trim();
  if (background) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", background);
}

export function readStoredTheme(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME;
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored) return normalizeThemeId(stored);
  return DEFAULT_THEME;
}

export function persistThemeLocally(theme: ThemeId) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}
