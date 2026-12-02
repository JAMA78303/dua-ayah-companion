"use client";

/** Browser side of push reminders: this device's subscription and its adhkar preferences. */

const PREFS_KEY = "dua-app:reminders";
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export interface ReminderPrefs {
  morning: boolean;
  evening: boolean;
  timezone: string;
}

export function readPrefs(): ReminderPrefs | null {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as ReminderPrefs) : null;
  } catch {
    return null;
  }
}

export function writePrefs(prefs: ReminderPrefs | null) {
  try {
    if (prefs) window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    else window.localStorage.removeItem(PREFS_KEY);
  } catch {
    // Private mode: the toggles still work, they just won't be remembered here.
  }
}

export function deviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = (value + "=".repeat((4 - (value.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Save the subscription and its preferences; links it to the account when signed in. */
export async function saveSubscription(subscription: PushSubscription, prefs: ReminderPrefs) {
  const response = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON(), ...prefs }),
  });
  if (!response.ok) throw new Error("save failed");
}

/** Why notifications can't work here, if they can't. */
export function unavailableMessage(): string | null {
  const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (iOS && !standalone) {
    return "On iPhone, add the app to your Home Screen first (Share → Add to Home Screen), then turn reminders on from there.";
  }
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return "This browser doesn't support notifications.";
  }
  if (!VAPID_PUBLIC_KEY) return "Reminders aren't set up on this server yet.";
  return null;
}

/** Ask for permission (if needed) and subscribe this device. */
export async function subscribeDevice(): Promise<PushSubscription | "denied" | "dismissed"> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "denied" : "dismissed";
  const registration = await navigator.serviceWorker.ready;
  return (
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToBytes(VAPID_PUBLIC_KEY),
    }))
  );
}

/**
 * Make sure this device can receive dua reminders: subscribe it if needed and link it to the signed-in
 * account, keeping whatever adhkar reminders it already has.
 */
export async function ensureDuaReminderDevice(): Promise<{ ok: true } | { ok: false; error: string }> {
  const message = unavailableMessage();
  if (message) return { ok: false, error: message };
  try {
    const subscription = await subscribeDevice();
    if (subscription === "denied") {
      return { ok: false, error: "Notifications are blocked for this app. Allow them in your browser or phone settings." };
    }
    if (subscription === "dismissed") return { ok: false, error: "Allow notifications to get dua reminders." };
    const stored = readPrefs();
    const prefs = { morning: stored?.morning ?? false, evening: stored?.evening ?? false, timezone: deviceTimezone() };
    await saveSubscription(subscription, prefs);
    writePrefs(prefs);
    return { ok: true };
  } catch {
    return { ok: false, error: "Couldn't turn on notifications. Please try again." };
  }
}
