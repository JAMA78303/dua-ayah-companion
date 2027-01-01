import type { Metadata } from "next";
import Link from "next/link";

import { ContactLine, LegalPage, LegalSection } from "@/components/legal/LegalPage";
import { GOOGLE_SIGN_IN } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Privacy policy · Dua & Ayah Companion",
  description: "What Companion stores, why, who helps us run it, and how to delete it.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="What you bring to Allah is personal. This page says what Companion keeps, why, and how to remove it. We don't sell your data, show adverts or use tracking or analytics tools."
    >
      <LegalSection title="Using Companion without an account">
        <p>You can read, listen and search without signing in. Your device remembers things like your theme, reciter, last ayah, adhkar progress and prayer location. That stays on your device until you clear it.</p>
        <ul>
          <li>
            <strong>What you write on Discover</strong>{" "}
            is matched to a feeling on your device. The words aren&apos;t sent to us. The
            feeling it matches, such as &ldquo;anxiety&rdquo;, is sent so we can show you an ayah. We don&apos;t save it to your account.
          </li>
          <li>
            <strong>Your location</strong>{" "}
            is only used if you choose it for prayer times. It&apos;s rounded to about 1 km, kept on your
            device, and sent from there to the prayer time service.
          </li>
          <li>
            <strong>&ldquo;Did this meet what you&apos;re feeling?&rdquo;</strong>{" "}
            If you answer, we store your yes or no and which ayah it was
            about. If you&apos;re signed in, it&apos;s linked to your account.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="If you create an account">
        <p>We store:</p>
        <ul>
          <li>your email address and a scrambled (hashed) form of your password
            {GOOGLE_SIGN_IN ? "; if you sign in with Google, the basic profile details Google shares, such as your name and email" : null}
          </li>
          <li>what you save, your journal entries, your personal duas and their reminders</li>
          <li>your theme and reciter</li>
          <li>your Supporter status, if you subscribe</li>
        </ul>
        <p>
          Your journal and personal duas can reveal your faith and how you feel, which many privacy laws treat as sensitive. We store
          them only because you choose to write them, and only to show them back to you. Other people using the app can&apos;t see them.
          As with most online services, whoever runs the database could technically access it. We don&apos;t read your entries unless you ask
          for help that needs it, or the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="Reminders">
        <p>
          If you turn on notifications, we store the address your browser gives us for sending them, your time zone and your choices.
          They travel through your browser&apos;s notification service, such as Apple&apos;s or Google&apos;s. A reminder never contains the words
          of your dua.
        </p>
      </LegalSection>

      <LegalSection title="Who helps us run Companion">
        <ul>
          <li><strong>Supabase</strong>{" "}
            stores accounts and the data above.</li>
          <li><strong>Vercel</strong>{" "}
            hosts the app. Like any host, it processes technical details such as your IP address and the pages requested.</li>
          <li><strong>Stripe</strong>{" "}
            handles Supporter payments. We never see your full card number.</li>
          <li><strong>Quran Foundation and QuranicAudio</strong>{" "}
            provide Qur&apos;an text and recitation. Recitation plays directly from their servers.</li>
          <li><strong>Aladhan</strong>{" "}
            calculates prayer times and the qibla from your rounded location.</li>
          <li><strong>Open-Meteo</strong>{" "}
            finds a city or town when you search for one.</li>
          {GOOGLE_SIGN_IN ? (
            <li><strong>Google</strong>, only if you choose to sign in with it.</li>
          ) : null}
        </ul>
        <p>
          When your device contacts one of these directly, that service sees your IP address. Some of them may process data outside your
          country. Links to sites such as sunnah.com and YouTube follow those sites&apos; own policies.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>We only use the cookies needed to keep you signed in. There are no advertising or tracking cookies.</p>
      </LegalSection>

      <LegalSection title="Keeping and deleting your data">
        <p>
          We keep your data while you have an account. You can delete it at any time:{" "}
          <Link href="/account/delete">delete your account</Link>. That removes your saves, journal, duas, reminders, answers and profile
          straight away, and ends any subscription. Backups and technical logs held by our providers can take longer to clear, and
          Stripe keeps payment records where the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          Depending on where you live, you can ask for a copy of your data, ask us to correct or delete it, withdraw your consent, or
          object to how it&apos;s used. You can also complain to your local data protection authority.
        </p>
      </LegalSection>

      <LegalSection title="Children">
        <p>Accounts are for people aged 13 and over. If you think a younger child has made one, contact us and we&apos;ll remove it.</p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>If we change this policy, we&apos;ll update the date at the top. If a change affects how we use your private entries, we&apos;ll tell you in the app first.</p>
      </LegalSection>

      <LegalSection title="Contact">
        <ContactLine />
      </LegalSection>
    </LegalPage>
  );
}
