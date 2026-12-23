"use client";

import { useEffect, useState } from "react";

import {
  deviceTimezone,
  readPrefs,
  saveSubscription,
  subscribeDevice,
  unavailableMessage,
  writePrefs,
  type ReminderPrefs,
} from "@/lib/push/client";

type ReminderState =
  | { status: "checking" }
  | { status: "unavailable"; message: string }
  | { status: "blocked" }
  | { status: "off"; subscription: PushSubscription | null }
  | { status: "on"; subscription: PushSubscription; prefs: ReminderPrefs };

export function RemindersSettings() {
  const [state, setState] = useState<ReminderState>({ status: "checking" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const set = (next: ReminderState) => {
      if (!cancelled) setState(next);
    };

    void (async () => {
      const message = unavailableMessage();
      if (message) return set({ status: "unavailable", message });
      // On a first visit the worker may still be registering; give it a moment.
      const registration =
        (await navigator.serviceWorker.getRegistration()) ??
        (await Promise.race([navigator.serviceWorker.ready, new Promise<undefined>((done) => setTimeout(done, 3000))]));
      if (!registration) {
        return set({ status: "unavailable", message: "Reminders work in the installed app (the service worker isn't running here)." });
      }
      if (Notification.permission === "denied") return set({ status: "blocked" });
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) return set({ status: "off", subscription: null });

      const stored = readPrefs();
      // Kept subscribed for dua reminders, with both adhkar reminders off.
      if (stored && !stored.morning && !stored.evening) return set({ status: "off", subscription });
      const prefs = { morning: stored?.morning ?? true, evening: stored?.evening ?? true, timezone: deviceTimezone() };
      // Travelled to a new timezone (or first run on this device): keep the server in step.
      if (!stored || stored.timezone !== prefs.timezone) {
        try {
          await saveSubscription(subscription, prefs);
          writePrefs(prefs);
        } catch {
          // Try again next time the sheet opens.
        }
      }
      set({ status: "on", subscription, prefs });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function turnOn() {
    setBusy(true);
    setError(null);
    try {
      const subscription = await subscribeDevice();
      if (subscription === "denied" || subscription === "dismissed") {
        setState(subscription === "denied" ? { status: "blocked" } : { status: "off", subscription: null });
        return;
      }
      const prefs = { morning: true, evening: true, timezone: deviceTimezone() };
      await saveSubscription(subscription, prefs);
      writePrefs(prefs);
      setState({ status: "on", subscription, prefs });
    } catch {
      setError("Couldn't turn reminders on. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(kind: "morning" | "evening") {
    if (state.status !== "on") return;
    const prefs = { ...state.prefs, [kind]: !state.prefs[kind], timezone: deviceTimezone() };
    setBusy(true);
    setError(null);
    try {
      // Both off: stay subscribed (dua reminders still use this device), just without adhkar.
      await saveSubscription(state.subscription, prefs);
      writePrefs(prefs);
      setState(prefs.morning || prefs.evening ? { ...state, prefs } : { status: "off", subscription: state.subscription });
    } catch {
      setError("Couldn't save that change. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-4 space-y-3 rounded-[18px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
      <h3 className="font-playfair text-xl font-semibold text-[var(--text-primary)]">Adhkar reminders</h3>

      {state.status === "checking" ? (
        <p className="text-xs text-[var(--text-secondary)]">Checking…</p>
      ) : state.status === "unavailable" ? (
        <p className="text-xs text-[var(--text-secondary)]">{state.message}</p>
      ) : state.status === "blocked" ? (
        <p className="text-xs text-[var(--text-secondary)]">
          Notifications are blocked for this app. Allow them in your browser or phone settings, then come back here.
        </p>
      ) : state.status === "off" ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-secondary)]">A gentle nudge for your morning and evening adhkar.</p>
          <button
            type="button"
            onClick={() => void turnOn()}
            disabled={busy}
            className="shrink-0 min-h-11 rounded-full bg-[var(--accent-primary)] px-5 text-sm font-bold text-[var(--on-accent-text)] disabled:opacity-60"
          >
            {busy ? "Turning on…" : "Turn on"}
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs text-[var(--text-secondary)]">Sent at your local time. Untick both to stop them.</p>
          {(
            [
              ["morning", "Morning adhkar", "from 7am"],
              ["evening", "Evening adhkar", "from 5pm"],
            ] as const
          ).map(([kind, label, when]) => (
            <label key={kind} className="flex items-center justify-between gap-3 text-sm text-[var(--text-primary)]">
              <span>
                {label} <span className="text-xs text-[var(--text-secondary)]">{when}</span>
              </span>
              <input
                type="checkbox"
                checked={state.prefs[kind]}
                disabled={busy}
                onChange={() => void toggle(kind)}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
            </label>
          ))}
        </>
      )}

      {error ? (
        <p className="text-xs text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
