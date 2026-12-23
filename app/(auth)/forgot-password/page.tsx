import type { Metadata } from "next";

import { ForgotPasswordClient } from "./ForgotPasswordClient";

export const metadata: Metadata = { title: "Reset your password · Dua & Ayah Companion" };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  return <ForgotPasswordClient expired={(await searchParams).reason === "expired"} />;
}
