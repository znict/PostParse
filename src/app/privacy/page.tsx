import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — PostParse",
  description:
    "How PostParse collects, uses, shares, and deletes your information.",
};

const EFFECTIVE_DATE = "12/09/2026";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="muted mt-3 space-y-3 text-[15px]">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="min-h-[70vh] bg-muted/40 py-12">
      <div className="container-page max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="section-title">Privacy Policy</h1>
        <p className="muted mt-3">
          Effective date: {EFFECTIVE_DATE}. This policy explains what PostParse
          collects, how we use it, and the choices you have.
        </p>

        <div className="panel mt-8">
          <Section title="Who we are">
            <p>
              PostParse helps you understand a bill or letter you upload by
              producing a plain-English summary, deadlines, next steps, and
              suggested replies. PostParse is not legal, medical, or tax advice.
              You can reach us at{" "}
              <a className="underline" href="mailto:hello@postparse.app">
                hello@postparse.app
              </a>
              .
            </p>
          </Section>

          <Section title="What we collect">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Account details:</strong> your email address, your name
                if your sign-in method provides it, and the sign-in method you
                use (email link or Google).
              </li>
              <li>
                <strong>Documents you upload:</strong> a photo or PDF of a bill
                or letter, plus the file type, file size, and the date you tell
                us you received it.
              </li>
              <li>
                <strong>Analysis results:</strong> the summary, deadlines, next
                steps, and reply drafts generated for your documents.
              </li>
              <li>
                <strong>Usage and subscription status:</strong> how many
                analyses you have used this month and whether your plan is free
                or Pro.
              </li>
              <li>
                <strong>Payment information:</strong> handled by Stripe for web
                purchases and by Apple or Google for in-app purchases. We do not
                receive or store full card numbers.
              </li>
              <li>
                <strong>Technical data:</strong> an IP address used briefly for
                rate limiting, and error and product events. We scrub document
                contents and account personal information from our analytics and
                error monitoring.
              </li>
            </ul>
          </Section>

          <Section title="How your documents are processed">
            <p>
              When you ask for an analysis, your document image or PDF is sent
              to our AI model provider, which reads it and extracts the details
              we return to you. That provider receives the document contents for
              the purpose of producing your analysis. We use the provider&apos;s
              paid tier and do not use your documents to train our own models.
            </p>
            <p>
              Analysis results are generated automatically and can be wrong.
              Always check the original document before paying or responding.
            </p>
          </Section>

          <Section title="Free analysis without an account">
            <p>
              You can try one analysis per day without creating an account.
              Before that analysis runs, Cloudflare Turnstile checks that the
              request comes from a real person. For this free flow we keep only
              a hashed form of your IP address and a daily counter used to
              enforce the once-per-day limit. The hash cannot be turned back
              into your IP address, and the counter is deleted after the day
              ends.
            </p>
            <p>
              The document and its analysis are not stored. The result appears
              once in your browser and is gone when you leave the page. Creating
              an account is the only way to keep a result, export its deadlines,
              or analyze another document.
            </p>
          </Section>

          <Section title="Who we share data with">
            <p>
              We do not sell your personal information. We share it only with
              service providers that run PostParse:
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 pr-4 font-semibold">Provider</th>
                    <th className="py-2 font-semibold">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Google</td>
                    <td className="py-2">
                      Google sign-in (email address and name)
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Resend</td>
                    <td className="py-2">
                      Sending sign-in links and deadline reminder emails
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Stripe</td>
                    <td className="py-2">
                      Processing web payments and billing portal
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">
                      Apple App Store and Google Play
                    </td>
                    <td className="py-2">
                      Processing in-app subscription purchases
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">RevenueCat</td>
                    <td className="py-2">
                      Managing and validating mobile subscriptions
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">AI model provider</td>
                    <td className="py-2">
                      Reading your document to produce your analysis (receives
                      document contents)
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Neon</td>
                    <td className="py-2">Hosting our PostgreSQL database</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Cloudflare</td>
                    <td className="py-2">
                      Content delivery and security in front of our servers,
                      including Turnstile verification for free analyses without
                      an account
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">PostHog</td>
                    <td className="py-2">
                      Product analytics without document contents or personal
                      information
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Sentry</td>
                    <td className="py-2">
                      Error monitoring with scrubbing enabled
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">Our hosting provider</td>
                    <td className="py-2">
                      Storing your uploaded files in a private directory on our
                      server
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              We may also disclose information if the law requires it or to
              protect the rights and safety of our users.
            </p>
          </Section>

          <Section title="How long we keep it">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Your documents and analyses stay until you delete the document,
                delete your account, or ask us to delete them.
              </li>
              <li>
                Deleting a document or your account removes the original file
                and the related database rows right away. Backup copies are
                purged within 30 days.
              </li>
              <li>
                Sign-in links and one-time email codes expire within 10 minutes
                or when used.
              </li>
              <li>
                Usage counters are kept while your account exists so we can
                enforce the free-plan limit.
              </li>
              <li>
                For free analyses without an account, the hashed IP address and
                daily counter are deleted after the day ends. The document and
                its result are never stored.
              </li>
            </ul>
          </Section>

          <Section title="Your choices">
            <p>
              You can download a copy of your data from the dashboard settings
              page (“Download my data”). You can delete a single document from
              your dashboard or results page. You can delete your entire account
              from the dashboard settings page; this removes your documents,
              analyses, usage records, and subscription records.
            </p>
            <p>
              Deleting your PostParse account does not cancel a subscription you
              bought through the App Store or Google Play. Cancel it in the
              store; only the store can stop that billing.
            </p>
          </Section>

          <Section title="Security">
            <p>
              Documents are stored in a private directory on our server and are
              served only to you through an authenticated route. Data travels
              over HTTPS. PostParse is not a HIPAA-covered entity and does not
              claim HIPAA compliance; please do not upload records you are not
              allowed to share.
            </p>
          </Section>

          <Section title="Cookies and tracking">
            <p>
              We use a session cookie to keep you signed in. We do not use
              advertising cookies or sell data to advertisers.
            </p>
          </Section>

          <Section title="Children">
            <p>
              PostParse is not directed to children under 13, and we do not
              knowingly collect their information.
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>
              If this policy changes in a meaningful way, we will update the
              effective date and tell you by email or in the app before the
              change takes effect.
            </p>
          </Section>

          <p className="mt-10 border-t pt-5 text-sm text-muted-foreground">
            Questions? Email{" "}
            <a className="underline" href="mailto:hello@postparse.app">
              hello@postparse.app
            </a>
            . See also our{" "}
            <Link className="underline" href="/terms">
              Terms of Use
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
