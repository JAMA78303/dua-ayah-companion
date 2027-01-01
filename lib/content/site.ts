/** Shown on the privacy and terms pages. Set NEXT_PUBLIC_CONTACT_EMAIL before launch. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;

/** Google sign-in is hidden until it is set up in Supabase; then set NEXT_PUBLIC_GOOGLE_SIGN_IN=on. */
export const GOOGLE_SIGN_IN = process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "on";

/** Change this whenever the privacy policy or terms change. */
export const LEGAL_UPDATED = "23 December 2026";
