import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use — PostParse",
  description: "The terms that apply when you use PostParse.",
};

const EFFECTIVE_DATE = "12/08/2026";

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

export default function TermsPage() {
  return (
    <main className="min-h-[70vh] bg-muted/40 py-12">
      <div className="container-page max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="section-title">Terms of Use</h1>
        <p className="muted mt-3">
          Effective date: {EFFECTIVE_DATE}. These terms apply when you use
          PostParse. By creating an account or using the service, you agree to
          them.
        </p>

        <div className="panel mt-8">
          <Section title="1. What PostParse is">
            <p>
              PostParse reads a bill or letter you upload and prepares a
              plain-English summary, deadlines, suggested next steps, and reply
              drafts. It is an informational tool only. It is not legal,
              medical, or tax advice, and it does not create any professional
              relationship. PostParse is not a law firm, an insurer, a tax
              adviser, or a consumer-advocacy organization.
            </p>
            <p>
              Outputs are generated automatically and can be incomplete or
              wrong. Every code, amount, and date we show should be checked
              against your original document. You are responsible for decisions
              you make and for what you pay, sign, or send.
            </p>
          </Section>

          <Section title="2. Your account">
            <p>
              Sign-up and sign-in are the same step: you sign in with Google or
              a link we email you, and your account is created the first time
              you sign in successfully. Keep your email account secure; anyone
              with access to it can access your PostParse account.
            </p>
          </Section>

          <Section title="3. Documents you upload">
            <p>
              You keep ownership of the documents you upload. You give us
              permission to store, process, and send them to our AI model
              provider solely to produce your analysis and to show it back to
              you and to you alone.
            </p>
            <p>
              Only upload documents you have the right to share. Do not upload
              someone else&apos;s sensitive information without permission, and
              do not upload unlawful content.
            </p>
          </Section>

          <Section title="4. Plans, billing, and auto-renewal">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                The free plan includes 3 analyses per calendar month. PostParse
                Pro is $4.99 per month, plus any applicable tax.
              </li>
              <li>
                Pro subscriptions renew automatically each month until you
                cancel. Cancel any time; the change takes effect at the end of
                the current billing period.
              </li>
              <li>
                If you subscribe on the web, Stripe bills you and the dashboard
                opens the billing portal to cancel or update payment details.
              </li>
              <li>
                If you subscribe in the PostParse mobile app, Apple or Google
                bills you, manages the subscription, and handles cancellation
                under the app store&apos;s rules. Deleting your PostParse
                account does not cancel a store subscription; cancel it in the
                store.
              </li>
            </ul>
          </Section>

          <Section title="5. Refunds">
            <p>
              Purchases made in the App Store or Google Play are refunded
              according to that store&apos;s policy, and the store decides the
              outcome. For web purchases handled by Stripe, fees are
              non-refundable except where the law requires a refund. You can
              always cancel before the next renewal to avoid another charge.
            </p>
          </Section>

          <Section title="6. Acceptable use">
            <p>
              Do not misuse the service: no scraping, no attempts to bypass
              usage limits or security, no reverse engineering, no uploading
              malware, and no use that breaks the law. We may suspend or end
              access if you do.
            </p>
          </Section>

          <Section title="7. Availability and changes">
            <p>
              The service is provided &quot;as is&quot; and can change. We may
              add, modify, or remove features, and we may pause the service for
              maintenance. We do not promise that every analysis will succeed or
              that the service will always be available.
            </p>
          </Section>

          <Section title="8. Limitation of liability">
            <p>
              To the maximum extent permitted by law, PostParse and its
              operators are not liable for indirect, incidental, special,
              consequential, or punitive damages, or for lost profits, data, or
              opportunities, arising from your use of the service or from
              reliance on an analysis.
            </p>
            <p>
              To the maximum extent permitted by law, our total liability for
              any claim related to the service is limited to the greater of (a)
              the amount you paid us in the 12 months before the claim or (b)
              $50. Nothing in these terms limits rights that cannot be limited
              under applicable consumer law.
            </p>
          </Section>

          <Section title="9. Ending your use">
            <p>
              You can stop using PostParse at any time, and you can delete your
              account from the dashboard settings page. We can suspend or end
              access if you violate these terms or if the law requires it.
            </p>
          </Section>

          <Section title="10. Changes to these terms">
            <p>
              If these terms change in a meaningful way, we will update the
              effective date and tell you by email or in the app before the
              change takes effect. If you keep using PostParse after that, the
              new terms apply.
            </p>
          </Section>

          <p className="mt-10 border-t pt-5 text-sm text-muted-foreground">
            Questions? Email{" "}
            <a className="underline" href="mailto:hello@postparse.app">
              hello@postparse.app
            </a>
            . See also our{" "}
            <Link className="underline" href="/privacy">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
