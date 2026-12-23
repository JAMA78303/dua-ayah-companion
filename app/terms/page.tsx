import type { Metadata } from "next";
import Link from "next/link";

import { ContactLine, LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of use · Dua & Ayah Companion",
  description: "The terms for using Companion.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" intro="By using Companion you agree to these terms. We've kept them short and plain.">
      <LegalSection title="What Companion is, and isn't">
        <p>
          Companion helps you find ayat, duas and remembrance for what you&apos;re going through. It isn&apos;t a source of religious rulings:
          please take questions of fiqh and creed to a qualified scholar.
        </p>
        <p>
          It isn&apos;t medical or mental health care either. If you&apos;re struggling, please speak to a doctor or someone you trust. If you or
          someone else is in danger, contact your local emergency services.
        </p>
      </LegalSection>

      <LegalSection title="Accuracy">
        <p>
          We give sources so you can check for yourself, and we take care over them, but mistakes can happen. Prayer times are
          calculated and can differ from your mosque&apos;s, so follow your local mosque where they do. Reminders can arrive late or not at
          all. If you spot an error, please tell us.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <p>
          You must be 13 or over to have an account. Keep your password safe. You can{" "}
          <Link href="/account/delete">delete your account</Link> whenever you like.
        </p>
      </LegalSection>

      <LegalSection title="What you write">
        <p>
          Your journal and personal duas are yours. You only allow us to store them and show them back to you, as described in our{" "}
          <Link href="/privacy">privacy policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Supporter subscriptions">
        <ul>
          <li>Supporter is optional. The Qur&apos;an, duas and prayer times stay free.</li>
          <li>The price is shown before you pay. It renews automatically until you cancel.</li>
          <li>If you cancel from the Supporter page, you keep the benefits until the end of the period you&apos;ve paid for.</li>
          <li>If you delete your account, the subscription ends straight away.</li>
          <li>Payments aren&apos;t refunded automatically, but contact us if something went wrong. Nothing here limits your legal rights to a refund.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Fair use">
        <p>Please don&apos;t try to break, overload or misuse the app, or access anyone else&apos;s account. We may suspend accounts that do.</p>
      </LegalSection>

      <LegalSection title="Other people's work">
        <p>
          Translations, recitations and linked videos belong to their owners. Sharing an ayah or dua from the app is welcome; copying the
          app&apos;s content in bulk isn&apos;t.
        </p>
      </LegalSection>

      <LegalSection title="Our responsibility">
        <p>
          Companion is provided as it is, and we can&apos;t promise it will always be available or free of errors. As far as the law allows,
          we aren&apos;t liable for losses that come from relying on it. Nothing here removes rights you have by law.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>If we change these terms, we&apos;ll update the date at the top.</p>
        <ContactLine />
      </LegalSection>
    </LegalPage>
  );
}
