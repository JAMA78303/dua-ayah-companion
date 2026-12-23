"use client";

import { Bell, BellOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { addPersonalDua, deletePersonalDua, markDuaAnswered, reopenDua, setDuaReminder } from "@/app/actions/personalDuas";
import { ensureDuaReminderDevice } from "@/lib/push/client";
import type { DuaReminder } from "@/lib/push/reminders";

export interface PersonalDua {
  id: string;
  text: string;
  answered_at: string | null;
  answered_note: string | null;
  created_at: string;
  remind?: DuaReminder | null;
}

const REMINDER_OPTIONS: { value: DuaReminder; label: string; hint: string }[] = [
  { value: "morning", label: "Mornings", hint: "every morning" },
  { value: "evening", label: "Evenings", hint: "every evening" },
  { value: "friday", label: "Fridays", hint: "Friday afternoons, before Maghrib" },
];

const dateLabel = (iso: string) => new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

const buttonClass =
  "rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] disabled:opacity-50";

function DuaItem({ dua }: { dua: PersonalDua }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [answering, setAnswering] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [choosingReminder, setChoosingReminder] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const reminder = REMINDER_OPTIONS.find((option) => option.value === dua.remind);

  function chooseReminder(value: DuaReminder | null) {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      // Ask for notification permission first, while the tap still counts as the user's gesture.
      const device = value ? await ensureDuaReminderDevice() : null;
      const result = await setDuaReminder(dua.id, value);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setChoosingReminder(false);
      if (device && !device.ok) setNotice(`Reminder saved, but this device won't show it: ${device.error}`);
      router.refresh();
    });
  }

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        setAnswering(false);
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <li className="card-elevated space-y-3 p-4">
      <p className="whitespace-pre-wrap text-[15px] leading-7 text-[var(--text-primary)]">{dua.text}</p>
      <p className="text-xs text-[var(--text-secondary)]">
        {dua.answered_at ? `Asked ${dateLabel(dua.created_at)} · Answered ${dateLabel(dua.answered_at)}` : `Asked ${dateLabel(dua.created_at)}`}
      </p>
      {dua.answered_note ? (
        <p className="rounded-[14px] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm italic text-[var(--text-secondary)]">{dua.answered_note}</p>
      ) : null}

      {answering ? (
        <div className="space-y-2">
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={1000}
            placeholder="How was it answered? (optional)"
            className="w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none ring-[var(--accent-primary)] focus:ring-2"
          />
          <div className="flex gap-2">
            <button type="button" disabled={pending} onClick={() => run(() => markDuaAnswered(dua.id, note))} className={buttonClass}>
              Alhamdulillah, save
            </button>
            <button type="button" disabled={pending} onClick={() => setAnswering(false)} className={buttonClass}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {!dua.answered_at && dua.remind !== undefined ? (
            <button
              type="button"
              disabled={pending}
              aria-expanded={choosingReminder}
              onClick={() => setChoosingReminder((open) => !open)}
              className={`${buttonClass} inline-flex items-center gap-1.5 ${reminder ? "border-[var(--accent-primary)] text-[var(--accent-primary)]" : ""}`}
            >
              <Bell className="size-3.5" strokeWidth={1.8} aria-hidden />
              {reminder ? `Reminder: ${reminder.label}` : "Remind me"}
            </button>
          ) : null}
          {dua.answered_at ? (
            <button type="button" disabled={pending} onClick={() => run(() => reopenDua(dua.id))} className={buttonClass}>
              Move back to asking
            </button>
          ) : (
            <button type="button" disabled={pending} onClick={() => setAnswering(true)} className={buttonClass}>
              ✓ Mark answered
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (window.confirm("Delete this dua?")) run(() => deletePersonalDua(dua.id));
            }}
            className={buttonClass}
          >
            Delete
          </button>
        </div>
      )}
      {choosingReminder ? (
        <div className="space-y-2 rounded-[14px] bg-[var(--bg-subtle)] p-3">
          <p className="text-xs text-[var(--text-secondary)]">
            A gentle nudge on your devices with notifications on. It never shows what you wrote.
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Remind me">
            {REMINDER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                disabled={pending}
                aria-pressed={dua.remind === option.value}
                title={option.hint}
                onClick={() => chooseReminder(option.value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                  dua.remind === option.value
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-text)]"
                    : "border-[var(--border)] bg-[var(--card-bg)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                }`}
              >
                {option.label}
              </button>
            ))}
            {dua.remind ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => chooseReminder(null)}
                className={`${buttonClass} inline-flex items-center gap-1.5`}
              >
                <BellOff className="size-3.5" strokeWidth={1.8} aria-hidden />
                Turn off
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {notice ? <p className="text-xs text-[var(--text-secondary)]">{notice}</p> : null}
      {error ? <p className="text-xs text-[var(--destructive)]">{error}</p> : null}
    </li>
  );
}

export function MyDuasView({ duas }: { duas: PersonalDua[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const asking = duas.filter((d) => !d.answered_at);
  const answered = duas.filter((d) => d.answered_at);

  function add() {
    setError(null);
    startTransition(async () => {
      const result = await addPersonalDua(text);
      if (result.ok) {
        setText("");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="space-y-8">
      <section className="card-elevated space-y-3 p-4">
        <label htmlFor="new-dua" className="text-sm font-semibold text-[var(--text-primary)]">
          Add a dua
        </label>
        <textarea
          id="new-dua"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          placeholder="What are you asking Allah for?"
          className="w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none ring-[var(--accent-primary)] focus:ring-2"
        />
        <div className="flex items-center justify-between">
          {error ? <p className="text-xs text-[var(--destructive)]">{error}</p> : <span />}
          <button
            type="button"
            disabled={pending || !text.trim()}
            onClick={add}
            className="rounded-full bg-[var(--accent-primary)] min-h-11 px-6 text-sm font-bold text-[var(--on-accent-text)] disabled:opacity-60"
          >
            {pending ? "Saving..." : "Add"}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-playfair text-[22px] font-semibold text-[var(--text-primary)]">{`Asking (${asking.length})`}</h2>
        {asking.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">Nothing here yet. Add the first thing on your heart.</p>
        ) : (
          <ul className="space-y-3">
            {asking.map((dua) => (
              <DuaItem key={dua.id} dua={dua} />
            ))}
          </ul>
        )}
      </section>

      {answered.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-playfair text-[22px] font-semibold text-[var(--text-primary)]">{`Answered (${answered.length})`}</h2>
          <ul className="space-y-3">
            {answered.map((dua) => (
              <DuaItem key={dua.id} dua={dua} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
