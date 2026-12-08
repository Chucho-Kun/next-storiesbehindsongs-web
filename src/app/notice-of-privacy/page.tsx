import type { Metadata } from "next";
import { ConsentSettingsButton } from "@/shared/ui/ConsentSettingsButton";

const EFFECTIVE_DATE = "December 2, 2026";
const LAST_UPDATED = "December 8, 2026";
const CONTACT_EMAIL = "gameroapp@gmail.com";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Stories Behind Songs collects, uses, and protects information, including cookies, Google Analytics, Google AdSense, push notifications, embedded videos, and translation.",
  alternates: { canonical: "/notice-of-privacy/" },
  robots: { index: true, follow: true },
};

const linkClass = "text-title underline underline-offset-2 hover:brightness-110";

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-foreground">
      <h1 className="text-3xl font-bold text-title">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted">
        Effective date: {EFFECTIVE_DATE} · Last updated: {LAST_UPDATED}
      </p>

      <p className="mt-6 leading-relaxed text-black">
        This Privacy Policy explains how Jesus Peralta (&quot;we&quot;,
        &quot;us&quot;, or &quot;our&quot;) collects, uses, and shares
        information when you visit{" "}
        <a
          href="https://storiesbehindsongs.com"
          className={linkClass}
          target="_blank"
          rel="noopener noreferrer"
        >
          storiesbehindsongs.com
        </a>{" "}
        (the &quot;Site&quot;) and its pages.
      </p>

      <nav aria-label="Contents" className="mt-8 border-l-2 border-neutral-300 pl-4">
        <p className="text-sm font-bold uppercase tracking-wide text-neutral-600">
          Contents
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-neutral-700">
          <li>
            <a className="underline" href="#who-we-are">Who we are</a>
          </li>
          <li>
            <a className="underline" href="#information-we-collect">Information we collect</a>
          </li>
          <li>
            <a className="underline" href="#how-we-use">How we use information</a>
          </li>
          <li>
            <a className="underline" href="#legal-bases">Legal bases</a>
          </li>
          <li>
            <a className="underline" href="#cookies">Cookies and similar technologies</a>
          </li>
          <li>
            <a className="underline" href="#advertising">Advertising and Google</a>
          </li>
          <li>
            <a className="underline" href="#analytics">Analytics</a>
          </li>
          <li>
            <a className="underline" href="#notifications">Notifications</a>
          </li>
          <li>
            <a className="underline" href="#consent">Consent and privacy settings</a>
          </li>
          <li>
            <a className="underline" href="#third-parties">Third-party services</a>
          </li>
          <li>
            <a className="underline" href="#transfers">International transfers</a>
          </li>
          <li>
            <a className="underline" href="#retention">Retention</a>
          </li>
          <li>
            <a className="underline" href="#security">Security</a>
          </li>
          <li>
            <a className="underline" href="#rights">Your rights</a>
          </li>
          <li>
            <a className="underline" href="#children">Children</a>
          </li>
          <li>
            <a className="underline" href="#changes">Changes</a>
          </li>
          <li>
            <a className="underline" href="#contact">Contact</a>
          </li>
        </ol>
      </nav>

      <section id="who-we-are" className="mt-10">
        <h2 className="text-xl font-bold text-title">1. Who we are</h2>
        <p className="mt-3 leading-relaxed text-black">
          The data controller responsible for the Site is <strong>Jesus Peralta</strong>,
          based in <strong>Mexico</strong>. You can contact us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
            {CONTACT_EMAIL}
          </a>
          . If you need a postal address for a legal notice, contact us by email
          and we will provide it.
        </p>
      </section>

      <section id="information-we-collect" className="mt-10">
        <h2 className="text-xl font-bold text-title">2. Information we collect</h2>

        <h3 className="mt-5 font-semibold text-black">
          Information you provide
        </h3>
        <ul className="mt-2 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>
            If you email us, we receive your email address, name (if you include
            it), and the content of your message.
          </li>
          <li>
            We do not offer user accounts, payments, or a newsletter, so we do
            not collect passwords, financial information, or subscription data.
          </li>
        </ul>

        <h3 className="mt-6 font-semibold text-black">
          Information collected automatically
        </h3>
        <p className="mt-2 leading-relaxed text-black">
          When you visit the Site, our hosting provider and analytics tools may
          automatically record:
        </p>
        <ul className="mt-2 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>IP address and approximate location derived from it.</li>
          <li>Browser type, device type, operating system, and language.</li>
          <li>
            Pages viewed, links clicked, referring page, date and time, and time
            spent on a page.
          </li>
          <li>Search terms you enter in the Site search.</li>
          <li>Aggregate and event-level analytics about how the Site is used.</li>
        </ul>
        <p className="mt-3 leading-relaxed text-black">
          We do not use this information to identify you by name. Google and its
          partners may use cookies and similar technologies to personalize
          advertising and measure its performance, as explained in Section 6.
        </p>

        <h3 className="mt-6 font-semibold text-black">
          Embedded media and translation
        </h3>
        <p className="mt-2 leading-relaxed text-black">
          Some pages embed YouTube videos in privacy-enhanced mode
          (<code className="text-sm">youtube-nocookie.com</code>). When you play
          a video, YouTube and Google may collect information about your device
          and viewing activity under their own policies. If you use the
          floating translation feature, the page content is sent to Google
          Translate and Google may set cookies and process the text you are
          viewing.
        </p>
      </section>

      <section id="how-we-use" className="mt-10">
        <h2 className="text-xl font-bold text-title">3. How we use information</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>To operate, maintain, and secure the Site.</li>
          <li>
            To measure aggregate traffic and understand which articles are
            useful, so we can improve content and navigation.
          </li>
          <li>
            To display advertising through Google AdSense and measure its
            performance.
          </li>
          <li>To respond to your emails and requests.</li>
          <li>
            To send the occasional push alert you asked for when you turn on
            alerts.
          </li>
          <li>
            To detect abuse, fraud, or technical problems, and to comply with
            legal obligations.
          </li>
        </ul>
        <p className="mt-3 leading-relaxed text-black">
          We do not sell your personal information for money. We do not use your
          email address for marketing unless you ask us to.
        </p>
      </section>

      <section id="legal-bases" className="mt-10">
        <h2 className="text-xl font-bold text-title">4. Legal bases</h2>
        <p className="mt-3 leading-relaxed text-black">
          Where the EU or UK GDPR applies, we rely on the following legal bases:
        </p>
        <ul className="mt-2 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>
            <strong>Consent:</strong> for personalized advertising cookies and
            similar technologies where consent is required, and for any optional
            feature that asks for it. You can withdraw consent at any time.
          </li>
          <li>
            <strong>Legitimate interests:</strong> to keep the Site secure,
            measure aggregate usage, improve our content, and respond to
            messages, balanced against your rights and expectations.
          </li>
          <li>
            <strong>Legal obligation:</strong> when we must retain or disclose
            information to comply with applicable law.
          </li>
        </ul>
      </section>

      <section id="cookies" className="mt-10">
        <h2 className="text-xl font-bold text-title">
          5. Cookies and similar technologies
        </h2>
        <p className="mt-3 leading-relaxed text-black">
          Cookies are small text files stored on your device. We and our
          providers also use local storage and similar technologies. The table
          below describes the main categories and examples. Names and durations
          are typical and may change; third parties control their own cookies.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-300 text-neutral-700">
                <th className="py-2 pr-3 font-semibold">Category</th>
                <th className="py-2 pr-3 font-semibold">Examples</th>
                <th className="py-2 pr-3 font-semibold">Purpose</th>
                <th className="py-2 font-semibold">Set by</th>
              </tr>
            </thead>
            <tbody className="text-black">
              <tr className="border-b border-neutral-300 align-top">
                <td className="py-2 pr-3">Consent</td>
                <td className="py-2 pr-3">
                  <code>euconsent-v2</code>, consent state
                </td>
                <td className="py-2 pr-3">
                  Remember your advertising consent choices.
                </td>
                <td className="py-2">Google CMP</td>
              </tr>
              <tr className="border-b border-neutral-300 align-top">
                <td className="py-2 pr-3">Analytics</td>
                <td className="py-2 pr-3">
                  <code>_ga</code>, <code>_ga_*</code>
                </td>
                <td className="py-2 pr-3">
                  Measure aggregate traffic and usage.
                </td>
                <td className="py-2">Google Analytics</td>
              </tr>
              <tr className="border-b border-neutral-300 align-top">
                <td className="py-2 pr-3">Advertising</td>
                <td className="py-2 pr-3">
                  <code>__gads</code>, <code>__gpi</code>, <code>IDE</code>
                </td>
                <td className="py-2 pr-3">
                  Deliver, personalize, and measure ads.
                </td>
                <td className="py-2">Google AdSense and partners</td>
              </tr>
              <tr className="border-b border-neutral-300 align-top">
                <td className="py-2 pr-3">Preferences</td>
                <td className="py-2 pr-3">
                  <code>googtrans</code>, <code>sbs:translate-lang:v1</code>
                </td>
                <td className="py-2 pr-3">
                  Remember your translation language.
                </td>
                <td className="py-2">Google Translate and us</td>
              </tr>
              <tr className="border-b border-neutral-300 align-top">
                <td className="py-2 pr-3">Favorites</td>
                <td className="py-2 pr-3">
                  <code>sbs_favorites</code>
                </td>
                <td className="py-2 pr-3">
                  Remember the songs you save in My Favorites on this browser.
                </td>
                <td className="py-2">Us</td>
              </tr>
              <tr className="align-top">
                <td className="py-2 pr-3">Media</td>
                <td className="py-2 pr-3">
                  <code>YSC</code>, <code>VISITOR_INFO1_LIVE</code>,{" "}
                  <code>NID</code>
                </td>
                <td className="py-2 pr-3">
                  Play embedded YouTube videos and protect them from abuse.
                </td>
                <td className="py-2">YouTube and Google</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 leading-relaxed text-black">
          The <code>sbs_favorites</code> cookie is functional. It stores only
          the songs you choose to save, lasts up to one year, and is not used
          for advertising or analytics. You can delete it with{" "}
          <strong>Clear all</strong> on{" "}
          <a href="/favorites/" className={linkClass}>
            My Favorites
          </a>{" "}
          or from your browser settings.
        </p>

        <p className="mt-4 leading-relaxed text-black">
          You can block or delete cookies through your browser settings. If you
          block all cookies, some features (such as the translation preference
          or My Favorites) may not work. Browser controls vary; see your
          browser&apos;s help pages.
        </p>
      </section>

      <section id="advertising" className="mt-10">
        <h2 className="text-xl font-bold text-title">6. Advertising and Google</h2>
        <p className="mt-3 leading-relaxed text-black">
          We use Google AdSense to display advertising. Google and its partners
          may use cookies and similar technologies to serve ads based on your
          prior visits to this Site or other websites, to limit how often you
          see an ad, and to measure ad performance.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          Third-party vendors, including Google, use cookies to serve ads based
          on your prior visits to this website or other websites. Google&apos;s
          use of advertising cookies enables it and its partners to serve ads to
          you based on your visit to this Site and/or other sites on the
          Internet. You may opt out of personalized advertising by visiting{" "}
          <a
            href="https://www.google.com/settings/ads"
            className={linkClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Ads Settings
          </a>
          . You can also opt out of a third-party vendor&apos;s use of cookies
          for personalized advertising at{" "}
          <a
            href="https://www.aboutads.info/choices/"
            className={linkClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            aboutads.info
          </a>
          ,{" "}
          <a
            href="https://www.youronlinechoices.eu/"
            className={linkClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            Your Online Choices
          </a>
          , or the{" "}
          <a
            href="https://optout.networkadvertising.org/"
            className={linkClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            Network Advertising Initiative
          </a>
          . Opting out does not mean you will stop seeing ads; it means the ads
          may be less relevant to you.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          For more information about how Google uses information from sites that
          use its services, see{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            className={linkClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            How Google uses information from sites or apps that use our services
          </a>
          . We do not receive your name, email address, or payment details from
          Google as part of this advertising.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          If you are in the EEA, the UK, or Switzerland and do not consent to
          personalized advertising, Google may serve non-personalized ads or no
          ads. The Site remains accessible in either case.
        </p>
      </section>

      <section id="analytics" className="mt-10">
        <h2 className="text-xl font-bold text-title">7. Analytics</h2>
        <p className="mt-3 leading-relaxed text-black">
          We use Google Analytics 4 to understand aggregate traffic: how many
          people visit, which pages they read, which countries and devices they
          use, and which searches they make. Google Analytics may set the{" "}
          <code>_ga</code> and <code>_ga_*</code> cookies. We configure
          Analytics to retain event data for two months and user-level data for
          up to fourteen months, with user data reset on new activity.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          You can prevent Google Analytics from using your data by installing
          the{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            className={linkClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Analytics opt-out browser add-on
          </a>
          , by blocking cookies in your browser, or by contacting us as
          described in Section 14.
        </p>
      </section>

      <section id="notifications" className="mt-10">
        <h2 className="text-xl font-bold text-title">8. Notifications</h2>
        <p className="mt-3 leading-relaxed text-black">
          If you turn on alerts with <strong>Get alerts</strong> in the footer
          or with the card shown after a story, your browser creates a Web Push
          subscription. We store only the push endpoint and the two encryption
          keys needed to deliver a notification. We do not store your name,
          email address, IP address, or a Google Analytics identifier, and we do
          not create an account for you.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          We use this information only to send occasional manual alerts about
          new stories or sections. Delivery is handled by your browser&apos;s
          push service (for example Google, Mozilla, Microsoft, or Apple), which
          necessarily receives the notification and may process your IP address
          under its own privacy policy. We do not sell or share the subscription
          with anyone else.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          You can turn alerts off at any time with <strong>Turn off</strong>{" "}
          next to <strong>Alerts on</strong> in the footer. That cancels the
          browser subscription and deletes our record. You can also block
          notifications in your browser settings; if you do, we cannot notify
          you again unless you re-enable alerts.
        </p>
      </section>

      <section id="consent" className="mt-10">
        <h2 className="text-xl font-bold text-title">
          9. Consent and privacy settings
        </h2>
        <p className="mt-3 leading-relaxed text-black">
          For visitors in the EEA, the UK, and Switzerland, we use Google&apos;s
          certified consent management platform (CMP), which follows the IAB
          Transparency and Consent Framework. The message lets you consent,
          refuse, or manage advertising partners and purposes. Your choice is
          stored so we can respect it on future visits.
        </p>
        <p className="mt-3 leading-relaxed text-black">
          You can reopen the message and change or withdraw your choices at any
          time:
        </p>
        <ConsentSettingsButton />
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          The button only works in regions where the consent message applies. If
          you are outside those regions, you can still manage cookies in your
          browser. Withdrawing consent does not affect the lawfulness of
          processing carried out before the withdrawal.
        </p>
      </section>

      <section id="third-parties" className="mt-10">
        <h2 className="text-xl font-bold text-title">10. Third-party services</h2>
        <p className="mt-3 leading-relaxed text-black">
          We use service providers that process information on our behalf or as
          independent controllers. The main ones are:
        </p>
        <ul className="mt-2 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>
            <strong>Google Analytics 4</strong> (Google LLC) for aggregate
            traffic measurement.{" "}
            <a
              href="https://policies.google.com/privacy"
              className={linkClass}
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>
            .
          </li>
          <li>
            <strong>Google AdSense</strong> (Google LLC) for advertising.{" "}
            <a
              href="https://policies.google.com/technologies/ads"
              className={linkClass}
              target="_blank"
              rel="noopener noreferrer"
            >
              Advertising policies
            </a>
            .
          </li>
          <li>
            <strong>Google Translate</strong> (Google LLC) when you use the
            translation feature.
          </li>
          <li>
            <strong>YouTube</strong> (Google LLC) for embedded videos, in
            privacy-enhanced mode.
          </li>
          <li>
            <strong>Railway</strong> for hosting the Site and its PostgreSQL
            database, with servers in the United States.
          </li>
        </ul>
        <p className="mt-3 leading-relaxed text-black">
          We are not responsible for the privacy practices of third-party sites
          you reach through links on the Site, including YouTube, social media,
          and other sites. Please review their policies.
        </p>
      </section>

      <section id="transfers" className="mt-10">
        <h2 className="text-xl font-bold text-title">11. International transfers</h2>
        <p className="mt-3 leading-relaxed text-black">
          Our providers may process information in the United States and other
          countries. Where information from the EEA, the UK, or Switzerland is
          transferred outside those regions, we rely on appropriate safeguards
          such as the European Commission&apos;s Standard Contractual Clauses or
          an adequacy decision. Google states that it complies with the EU-US
          Data Privacy Framework, the UK Extension, and the Swiss-US framework.
        </p>
      </section>

      <section id="retention" className="mt-10">
        <h2 className="text-xl font-bold text-title">12. Retention</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>
            <strong>Server logs:</strong> up to 30 days, unless needed to
            investigate a security incident.
          </li>
          <li>
            <strong>Google Analytics 4:</strong> event data for two months and
            user-level data for up to fourteen months, as currently configured.
          </li>
          <li>
            <strong>Advertising data:</strong> retained by Google according to
            its own policies and your consent choices.
          </li>
          <li>
            <strong>Email correspondence:</strong> up to 24 months after the
            conversation ends, unless a longer period is required by law.
          </li>
          <li>
            <strong>Consent records:</strong> for as long as needed to demonstrate
            compliance and to respect your choice.
          </li>
          <li>
            <strong>Translation preference:</strong> stored in your browser until
            you clear it.
          </li>
          <li>
            <strong>Push subscriptions:</strong> active while alerts are on;
            disabled subscriptions are deleted after 90 days.
          </li>
        </ul>
      </section>

      <section id="security" className="mt-10">
        <h2 className="text-xl font-bold text-title">13. Security</h2>
        <p className="mt-3 leading-relaxed text-black">
          We use HTTPS, access controls, and reputable service providers to
          protect information. No method of transmission or storage is
          completely secure, so we cannot guarantee absolute security. If you
          believe your information has been compromised, contact us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <section id="rights" className="mt-10">
        <h2 className="text-xl font-bold text-title">14. Your rights</h2>
        <p className="mt-3 leading-relaxed text-black">
          Depending on where you live, you may have some or all of the following
          rights:
        </p>
        <ul className="mt-2 list-disc space-y-2 pl-6 leading-relaxed text-black">
          <li>Access the information we hold about you.</li>
          <li>Correct inaccurate information.</li>
          <li>Delete information, subject to legal exceptions.</li>
          <li>Restrict or object to processing.</li>
          <li>Receive a portable copy of information you provided.</li>
          <li>Withdraw consent at any time.</li>
          <li>
            Lodge a complaint with a supervisory authority. In Mexico, you can
            contact the INAI; in the EEA, your local authority; in the UK, the
            ICO; in Switzerland, the FDPIC.
          </li>
        </ul>

        <h3 className="mt-6 font-semibold text-black">Mexico</h3>
        <p className="mt-2 leading-relaxed text-black">
          Under the Federal Law on Protection of Personal Data Held by Private
          Parties, you can exercise your ARCO rights (Access, Rectification,
          Cancellation, and Opposition) and withdraw consent by emailing us. We
          will respond within the period required by law.
        </p>

        <h3 className="mt-6 font-semibold text-black">
          California and other US states
        </h3>
        <p className="mt-2 leading-relaxed text-black">
          If you are a California resident, you may have the right to know,
          delete, correct, and limit the use of sensitive personal information;
          to opt out of the sale or sharing of personal information; and to not
          be discriminated against for exercising these rights. We do not sell
          personal information for money. We may share identifiers and internet
          activity with Google for personalized advertising, which may be
          considered &quot;sharing&quot; under the CPRA. You can opt out using
          the advertising links in Section 6 or by emailing us. Authorized agents
          may submit requests with proof of authorization.
        </p>

        <p className="mt-4 leading-relaxed text-black">
          To exercise any right, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
            {CONTACT_EMAIL}
          </a>{" "}
          with enough detail for us to verify and respond. We may ask for
          information to confirm your identity. We will respond within the time
          required by applicable law.
        </p>
      </section>

      <section id="children" className="mt-10">
        <h2 className="text-xl font-bold text-title">15. Children</h2>
        <p className="mt-3 leading-relaxed text-black">
          The Site is not directed to children under 16, and we do not knowingly
          collect personal information from them. If you believe a child has
          provided information to us, contact us and we will delete it.
        </p>
      </section>

      <section id="changes" className="mt-10">
        <h2 className="text-xl font-bold text-title">16. Changes to this policy</h2>
        <p className="mt-3 leading-relaxed text-black">
          We may update this policy to reflect changes in the Site, our
          providers, or the law. When we do, we will change the effective date at
          the top. Material changes will be highlighted on this page or, where
          appropriate, communicated through the Site.
        </p>
      </section>

      <section id="contact" className="mt-10">
        <h2 className="text-xl font-bold text-title">17. Contact</h2>
        <p className="mt-3 leading-relaxed text-black">
          For privacy questions, requests, or complaints, contact:
        </p>
        <p className="mt-3 leading-relaxed text-black">
          <strong>Jesus Peralta</strong>
          <br />
          Mexico
          <br />
          Email:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>
    </main>
  );
}
