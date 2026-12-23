"use client";

import { useEffect } from "react";

import { ThemeSelector } from "@/components/ThemeSelector";

interface ThemeSettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function ThemeSettingsPanel({ open, onClose }: ThemeSettingsPanelProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/45"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-panel-title"
        className="card-elevated mx-auto max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-b-none rounded-t-[24px] border-b-0 px-5 pb-8 pt-3"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-[var(--border)]" aria-hidden />
        <h2 id="theme-panel-title" className="font-playfair text-[28px] leading-tight font-semibold text-[var(--text-primary)]">
          Kiswah themes
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Six historical colours. Tap one to use it, or hold to read its story. Al-Abyad and Al-Aswad are
          free; Supporters unlock all six.
        </p>
        <div className="mt-5">
          <ThemeSelector />
        </div>
      </div>
    </div>
  );
}
