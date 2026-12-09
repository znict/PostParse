import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  CircleHelp,
  FileCheck2,
  FileText,
  HeartPulse,
  House,
  Landmark,
  ListChecks,
  MessageSquareText,
  ScanLine,
  ShieldCheck,
  SquareParking,
} from "lucide-react";
import {
  medicalAppealWindow,
  medicalCodes,
} from "@/lib/postparse/codes/medical";
import {
  parkingCodes,
  parkingHearingWindow,
} from "@/lib/postparse/codes/parking";
import { taxCodes } from "@/lib/postparse/codes/tax";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "PostParse — Make sense of your mail",
  description:
    "Snap any bill. Decode it in seconds. Plain-English help with medical bills, parking tickets, tax notices, and HOA letters.",
};

const documentTypes = [
  {
    icon: HeartPulse,
    title: "Medical bills",
    description:
      "Untangle insurance language, claim adjustments, and what to ask your provider.",
    detail: "Less jargon. Better questions.",
  },
  {
    icon: SquareParking,
    title: "Parking tickets",
    description:
      "Understand the violation and find the instructions for paying or disputing it.",
    detail: "Know what your ticket says.",
  },
  {
    icon: Landmark,
    title: "Tax notices",
    description:
      "See what the IRS is asking for and which details to check before you respond.",
    detail: "A notice is not always a bill.",
  },
  {
    icon: House,
    title: "HOA letters",
    description:
      "Turn a formal letter into a clear request, a next step, and a reply you can review.",
    detail: "Get to the point, calmly.",
  },
];

const steps = [
  {
    number: "01",
    icon: Camera,
    title: "Snap your letter.",
    description:
      "Take a clear photo or choose a file. Keep the full page, dates, and fine print in view.",
  },
  {
    number: "02",
    icon: ScanLine,
    title: "Find the plain English.",
    description:
      "Get a summary, key dates, and an explanation of the codes. See what needs a closer look.",
  },
  {
    number: "03",
    icon: ListChecks,
    title: "Know your next step.",
    description:
      "Review suggested actions and replies. Check the original letter before you act.",
  },
];

export default async function Home() {
  const user = await getSessionUser();
  const signedIn = Boolean(user);
  return (
    <main>
      <section
        className="hero-wash container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.08fr_1fr] lg:items-start lg:gap-14 lg:py-24"
        aria-labelledby="hero-heading"
      >
        <Stagger className="lg:pt-9">
          <StaggerItem>
            <p className="eyebrow mb-6 flex items-center gap-2">
              <span
                className="size-2 rounded-full bg-accent"
                aria-hidden="true"
              />
              A little clarity. A lot less worry.
            </p>
          </StaggerItem>
          <StaggerItem>
            <h1
              id="hero-heading"
              className="heading-display max-w-2xl text-balance"
            >
              Snap any bill. Decode it in seconds.
            </h1>
          </StaggerItem>
          <StaggerItem>
            <p className="muted mt-6 max-w-lg text-lg leading-relaxed">
              The mail can be complicated. Your next step shouldn’t be. Turn
              bills and official letters into plain English you can actually
              use.
            </p>
          </StaggerItem>
          <StaggerItem>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={signedIn ? "/app/scan" : "/signin"}
                className="button-primary min-h-12 gap-2"
              >
                Scan my first bill
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a
                href="#how-it-works"
                className="button-secondary min-h-12 gap-2"
              >
                See how it works
                <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            </div>
          </StaggerItem>
          <StaggerItem>
            <p className="muted mt-3 flex items-center gap-2 text-sm">
              <Check
                aria-hidden="true"
                className="size-4 shrink-0 text-primary-deep"
              />
              3 free analyses per calendar month. No card needed.
            </p>
          </StaggerItem>
          {!signedIn && (
            <StaggerItem>
              <p className="muted mt-3 text-sm">
                Not ready to sign up?{" "}
                <Link
                  href="/try"
                  className="font-semibold text-primary-deep underline underline-offset-4"
                >
                  Try one free scan without an account
                </Link>
                .
              </p>
            </StaggerItem>
          )}
          <StaggerItem>
            <p className="muted mt-3 max-w-md text-xs leading-relaxed">
              Your document is uploaded privately, analyzed, and kept in your
              history.
            </p>
          </StaggerItem>
        </Stagger>

        <FadeIn className="min-w-0" delay={0.12}>
          <figure
            className="relative min-w-0 rounded-[2rem] border border-primary/15 bg-primary/5 p-5 sm:p-7"
            aria-labelledby="sample-caption"
          >
            <figcaption
              id="sample-caption"
              className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold tracking-widest text-primary-deep uppercase">
                From formal to familiar
              </span>
              <span className="rounded-full bg-background px-3 py-1.5 text-muted-foreground">
                Illustrative example
              </span>
            </figcaption>
            <div className="mx-2 rounded-t-2xl border border-b-0 border-border bg-card px-5 pt-5 pb-8 sm:mx-5 sm:px-6">
              <div className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <FileText aria-hidden="true" className="size-4" />
                An example HOA letter
              </div>
              <blockquote className="font-serif text-lg leading-relaxed text-foreground/80">
                “Please contact the association to discuss the maintenance
                request.”
              </blockquote>
              <div className="mt-5 space-y-2" aria-hidden="true">
                <div className="h-1.5 w-full rounded bg-muted" />
                <div className="h-1.5 w-4/5 rounded bg-muted" />
              </div>
            </div>
            <div className="relative -mt-3 rounded-2xl border border-primary/20 bg-card p-5 shadow-lg shadow-primary/5 sm:p-6">
              <div className="mb-5 flex items-center gap-2.5 border-b border-border pb-4">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary-deep text-primary-foreground">
                  <ScanLine aria-hidden="true" className="size-4" />
                </span>
                <span className="font-semibold">Your letter, made clear.</span>
              </div>
              <p className="mb-1 text-xs font-semibold tracking-wider text-primary-deep uppercase">
                In a nutshell
              </p>
              <p className="text-lg leading-snug font-medium">
                Your HOA wants to talk about a maintenance request.
              </p>
              <div className="mt-5 grid gap-3">
                <div className="flex gap-3 rounded-xl bg-accent/15 p-3.5">
                  <CalendarDays
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <div className="text-sm">
                    <p className="font-semibold">
                      A deadline isn’t stated here.
                    </p>
                    <p className="mt-1 leading-relaxed text-foreground/75">
                      Verify on your original letter. This excerpt doesn’t tell
                      us when a response is due.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 px-1 py-1.5">
                  <MessageSquareText
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary-deep"
                  />
                  <div className="text-sm">
                    <p className="font-semibold">
                      A reply you could start with
                    </p>
                    <p className="muted mt-1 leading-relaxed">
                      “Could you clarify the maintenance request and confirm
                      when you need my response?”
                    </p>
                  </div>
                </div>
              </div>
              <p className="muted mt-4 border-t border-border pt-3 text-xs leading-relaxed">
                Based only on the fictional excerpt above. Not an analysis of
                your mail. PostParse is not legal, medical, or tax advice.
              </p>
            </div>
          </figure>
        </FadeIn>
      </section>

      <div className="border-y border-border bg-card/60">
        <div className="container-page flex flex-col gap-4 py-5 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-medium">
            <FileCheck2
              aria-hidden="true"
              className="size-4 text-primary-deep"
            />
            Built for the mail that matters
          </p>
          <p className="muted">
            Medical bills · Parking tickets · Tax notices · HOA letters
          </p>
        </div>
      </div>

      <section
        id="how-it-works"
        aria-labelledby="steps-heading"
        className="container-page section-space scroll-mt-24"
      >
        <div className="max-w-xl">
          <p className="eyebrow mb-3">A clearer path forward</p>
          <h2 id="steps-heading" className="section-title text-balance">
            From “what does this mean?” to “I’ve got this.”
          </h2>
          <p className="muted mt-4 leading-relaxed">
            One letter. Three simple steps. You stay in control of what happens
            next.
          </p>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <li key={number} className="panel">
              <div className="mb-7 flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/8 text-primary-deep">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span
                  className="font-serif text-3xl text-muted-foreground/60"
                  aria-hidden="true"
                >
                  {number}
                </span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="muted mt-3 leading-relaxed">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="documents"
        aria-labelledby="documents-heading"
        className="border-y border-border bg-muted/40"
      >
        <div className="container-page section-space">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="eyebrow mb-3">For your everyday paperwork</p>
              <h2 id="documents-heading" className="section-title text-balance">
                Big words. Small print. We get it.
              </h2>
            </div>
            <p className="muted max-w-xs leading-relaxed">
              Built around US bills and letters, not a one-size-fits-all
              document summary.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {documentTypes.map(({ icon: Icon, title, description, detail }) => (
              <article key={title} className="panel flex flex-col">
                <Icon
                  aria-hidden="true"
                  className="mb-7 size-6 text-primary-deep"
                />
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="muted mt-3 flex-1 text-sm leading-relaxed">
                  {description}
                </p>
                <p className="mt-6 border-t border-border pt-4 text-xs font-medium text-primary-deep">
                  {detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="why-postparse"
        aria-labelledby="knowledge-heading"
        className="container-page section-space scroll-mt-24"
      >
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <p className="eyebrow mb-3">Context makes the difference</p>
            <h2 id="knowledge-heading" className="section-title">
              Not a contract scanner.
            </h2>
            <p className="muted mt-5 leading-relaxed">
              A code can change the meaning of a whole letter. PostParse pairs
              plain English with references from the organizations behind the
              paperwork.
            </p>
            <div className="mt-7 flex gap-3 rounded-2xl bg-primary/5 p-5">
              <ShieldCheck
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-primary-deep"
              />
              <p className="text-sm leading-relaxed">
                No filling in the blanks. If an amount or date isn’t supported,
                you’ll be asked to verify it on your original letter.
              </p>
            </div>
            <p className="muted mt-4 text-xs leading-relaxed">
              These are reference examples, not findings about your document.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.values(medicalCodes).map((entry) => (
              <article key={entry.code} className="panel">
                <span className="rounded-md bg-primary/8 px-2.5 py-1 font-mono text-sm font-semibold text-primary-deep">
                  {entry.code}
                </span>
                <h3 className="mt-4 font-semibold">{entry.title}</h3>
                <p className="muted mt-2 text-sm leading-relaxed">
                  {entry.explanation}
                </p>
                <a
                  href={entry.sourceUrl}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-deep underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
                >
                  X12 code reference
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </a>
              </article>
            ))}
            <article className="panel">
              <span className="rounded-md bg-primary/8 px-2.5 py-1 font-mono text-sm font-semibold text-primary-deep">
                {taxCodes.CP2000.code}
              </span>
              <h3 className="mt-4 font-semibold">{taxCodes.CP2000.title}</h3>
              <p className="muted mt-2 text-sm leading-relaxed">
                {taxCodes.CP2000.explanation}
              </p>
              <a
                href={taxCodes.CP2000.sourceUrl}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-deep underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              >
                IRS notice guide
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </a>
            </article>
            <article className="panel">
              <span className="rounded-md bg-primary/8 px-2.5 py-1 font-mono text-sm font-semibold text-primary-deep">
                NYC DOF
              </span>
              <h3 className="mt-4 font-semibold">
                The right city. The right rule.
              </h3>
              <p className="muted mt-2 text-sm leading-relaxed">
                NYC parking codes connect to the city’s own explanations and
                hearing guidance. A rule from New York isn’t a rule everywhere.
              </p>
              <a
                href={parkingCodes["21"].sourceUrl}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-deep underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              >
                NYC violation guide
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </a>
            </article>
          </div>
        </div>

        <div className="mt-12 rounded-3xl border border-accent/40 bg-accent/8 p-6 sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <CalendarDays aria-hidden="true" className="mt-1 size-5 shrink-0" />
            <div>
              <h3 className="text-xl font-semibold">
                A clock needs a starting point.
              </h3>
              <p className="muted mt-2 text-sm leading-relaxed">
                General windows are context, not your personal deadline. Your
                letter’s printed dates and instructions come first. Never count
                from the day you scan it.
              </p>
            </div>
          </div>
          <div className="grid gap-7 md:grid-cols-3">
            {[
              medicalAppealWindow,
              taxCodes.CP2000.responseWindow,
              parkingHearingWindow,
            ].map((window) => (
              <div key={window.label}>
                <p className="font-serif text-3xl tracking-tight">
                  {window.referenceDays} <span className="text-lg">days</span>
                </p>
                <h4 className="mt-2 text-sm font-semibold">{window.label}</h4>
                <p className="muted mt-2 text-sm leading-relaxed">
                  {window.explanation}
                </p>
                <a
                  href={window.sourceUrl}
                  className="mt-3 inline-block text-sm font-medium text-primary-deep underline underline-offset-4"
                  aria-label={`Read the official guidance for ${window.label.toLowerCase()}`}
                >
                  Read the official guidance
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="start-heading"
        className="container-page pb-16 sm:pb-24"
      >
        <div className="rounded-[2rem] bg-primary-deep px-6 py-12 text-primary-foreground sm:px-12 sm:py-14">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-xl">
              <p className="mb-4 text-xs font-semibold tracking-widest text-accent uppercase">
                Less second-guessing. More clarity.
              </p>
              <h2 id="start-heading" className="section-title text-balance">
                Your next letter doesn’t have to feel so overwhelming.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">
                Start with 3 free analyses per calendar month. Pro is
                $4.99/month when you need unlimited analyses.
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 md:items-center">
              <Link
                href={signedIn ? "/app/scan" : "/signin"}
                className="button-accent min-h-12 gap-2"
              >
                Scan my first bill
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/pricing"
                className="text-sm underline underline-offset-4"
              >
                Find your plan
              </Link>
            </div>
          </div>
        </div>
        <p className="muted mt-6 flex items-start justify-center gap-2 text-center text-xs leading-relaxed">
          <CircleHelp aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          PostParse is not legal, medical, or tax advice. Always verify details
          on your original letter.
        </p>
      </section>
    </main>
  );
}
