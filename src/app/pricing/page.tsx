import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleHelp,
  FileText,
  Sparkles,
} from "lucide-react";
import { CheckoutButton } from "@/components/postparse/checkout-button";

export const metadata: Metadata = {
  title: "Pricing — PostParse",
  description:
    "Start with 3 free analyses per calendar month or explore PostParse Pro at $4.99/month. Payments are not enabled in this preview.",
};

const freeFeatures = [
  "3 analyses per calendar month",
  "Medical bills, parking tickets, tax notices, and HOA letters",
  "Plain-English summaries and next steps",
  "Deadline details and suggested replies",
];

const proFeatures = [
  "The same clear, source-backed explanations",
  "All four supported document types",
  "Summaries, deadlines, and suggested actions",
  "Reply drafts you can review before sending",
];

const questions = [
  {
    question: "What does one analysis include?",
    answer:
      "An analysis brings together a plain-English summary, supported deadline details, suggested actions, and reply drafts. Missing or unclear information is flagged for you to verify on the original letter. This preview uses a clearly labeled example, not a live analysis of your file.",
  },
  {
    question: "When do my free analyses reset?",
    answer:
      "The Free plan includes 3 analyses per calendar month. It is a monthly allowance, not a one-time trial. The preview’s usage display is for demonstration and is not a live billing record.",
  },
  {
    question: "Will I be charged if I try Pro here?",
    answer:
      "No. This is a product preview. The Pro button shows a checkout preview message; it does not collect payment details, charge you, or activate a subscription. The listed Pro price is $4.99 per month.",
  },
  {
    question: "Is PostParse a substitute for professional advice?",
    answer:
      "No. PostParse helps you understand your mail and prepare questions. It is not legal, medical, or tax advice. Check the original document and contact a qualified professional when you need advice about your situation.",
  },
];

export default function PricingPage() {
  return (
    <main>
      <section
        className="container-page pt-14 pb-10 text-center sm:pt-20 sm:pb-14"
        aria-labelledby="pricing-heading"
      >
        <p className="eyebrow mb-5">A simpler plan for your paperwork</p>
        <h1
          id="pricing-heading"
          className="heading-display mx-auto max-w-3xl text-balance"
        >
          A little less worry. A little more clarity.
        </h1>
        <p className="muted mx-auto mt-6 max-w-xl text-lg leading-relaxed">
          Start free. Get to know your mail in plain English. Choose the plan
          that feels right for you.
        </p>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/15 px-4 py-2 text-xs font-medium">
          <CircleHelp aria-hidden="true" className="size-3.5 shrink-0" />
          Product preview · Payments are not enabled
        </p>
      </section>

      <section
        className="container-page pb-16 sm:pb-24"
        aria-label="Compare PostParse plans"
      >
        <div className="mx-auto grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
          <article className="panel flex flex-col">
            <div className="mb-6 flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-primary-deep">
                <FileText aria-hidden="true" className="size-5" />
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                A good place to start
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">Free</h2>
            <p className="muted mt-2 text-sm">
              For the occasional “what does this mean?”
            </p>
            <p className="mt-7 flex items-baseline gap-2">
              <span className="font-serif text-6xl tracking-tight">$0</span>
              <span className="muted text-sm">/ month</span>
            </p>
            <p className="muted mt-3 text-sm">3 analyses per calendar month.</p>
            <ul className="my-8 flex-1 space-y-4 border-t border-border pt-7">
              {freeFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm leading-relaxed"
                >
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary-deep"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <div>
              <Link
                href="/signin"
                className="button-secondary min-h-12 w-full justify-center gap-2"
              >
                Start with Free
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <p className="muted mt-3 text-sm leading-relaxed">
                No card needed. Explore the guided demo.
              </p>
            </div>
          </article>

          <article className="panel relative flex flex-col ring-2 ring-primary-deep">
            <div className="mb-6 flex items-center justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary-deep">
                <Sparkles aria-hidden="true" className="size-5" />
              </span>
              <span className="rounded-full bg-accent/25 px-3 py-1.5 text-xs font-semibold">
                Your monthly plan
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">Pro</h2>
            <p className="muted mt-2 text-sm">
              Keep clarity part of your everyday routine.
            </p>
            <p className="mt-7 flex items-baseline gap-2">
              <span className="font-serif text-6xl tracking-tight">$4.99</span>
              <span className="muted text-sm">/ month</span>
            </p>
            <p className="muted mt-3 text-sm">
              Monthly subscription. Preview it before you decide.
            </p>
            <ul className="my-8 flex-1 space-y-4 border-t border-border pt-7">
              {proFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm leading-relaxed"
                >
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary-deep"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <CheckoutButton />
          </article>
        </div>
        <p className="muted mx-auto mt-7 max-w-2xl text-center text-xs leading-relaxed">
          Plan details describe the PostParse experience. In this preview,
          sign-in, analysis, and checkout are demonstrations. No real
          subscription is created.
        </p>
      </section>

      <section
        className="border-y border-border bg-muted/40"
        aria-labelledby="included-heading"
      >
        <div className="container-page grid gap-8 py-10 md:grid-cols-[0.8fr_1.2fr] md:items-center sm:py-14">
          <div>
            <p className="eyebrow mb-3">Clarity isn’t an extra</p>
            <h2 id="included-heading" className="section-title text-balance">
              The important things belong in every plan.
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">Sources, not guesswork.</h3>
              <p className="muted mt-2 text-sm leading-relaxed">
                Check the document excerpt or official reference behind an
                explanation. Unclear details stay flagged for review.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">You have the final say.</h3>
              <p className="muted mt-2 text-sm leading-relaxed">
                Suggested replies are a starting point. Nothing is sent on your
                behalf. Review your letter before you take action.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="container-page section-space"
        aria-labelledby="questions-heading"
      >
        <div className="mx-auto max-w-3xl">
          <div className="mb-9 text-center">
            <p className="eyebrow mb-3">The small print, in plain English</p>
            <h2 id="questions-heading" className="section-title">
              Good questions. Clear answers.
            </h2>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {questions.map(({ question, answer }) => (
              <details key={question} className="group py-5">
                <summary className="cursor-pointer rounded-md py-1 pr-3 text-base font-semibold marker:text-primary-deep">
                  {question}
                </summary>
                <p className="muted mt-3 pr-4 text-sm leading-relaxed">
                  {answer}
                </p>
              </details>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/signin" className="button-primary min-h-12 gap-2">
              Scan my first bill
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <p className="muted mt-6 text-xs leading-relaxed">
              PostParse is not legal, medical, or tax advice.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
