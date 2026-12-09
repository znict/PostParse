"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  FileCheck2,
  Lock,
  Quote,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import {
  MOTION_DURATION_FAST,
  MOTION_DURATION_SLOW,
  MOTION_EASE_OUT_EXPO,
} from "@/components/motion/tokens";
import { ActionStep } from "@/components/postparse/action-step";
import { AmountCountUp } from "@/components/postparse/amount-count-up";
import type { AnonymousAnalysis } from "@/lib/postparse/analyze-client";
import {
  deadlineBadge,
  deadlineTone,
  documentTypeLabel,
  formatIsoDate,
} from "@/lib/postparse/display";

function sourceLabel(type: AnonymousAnalysis["documentType"]) {
  return type === "unknown"
    ? "your document"
    : `your ${documentTypeLabel(type).toLowerCase()}`;
}

export function SignUpCta() {
  return (
    <section className="rounded-3xl border border-primary/25 bg-primary/5 p-6 sm:p-8">
      <p className="eyebrow">Keep this result</p>
      <h2 className="text-2xl font-semibold tracking-tight">
        Save this analysis and scan more.
      </h2>
      <p className="muted mt-3 max-w-xl text-sm">
        Create a free account to keep this decode in your history, export the
        deadlines to your calendar, and get 3 free analyses every month.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link className="button-primary" href="/signin?next=/app/scan">
          Create free account
          <ArrowRight size={16} />
        </Link>
        <Link className="button-secondary" href="/pricing">
          See pricing
        </Link>
      </div>
      <p className="muted mt-4 text-xs">
        Nothing from this free analysis is saved after you leave this page.
      </p>
    </section>
  );
}

export function AnonymousResults({
  analysis,
}: {
  analysis: AnonymousAnalysis;
}) {
  const reduceMotion = useReducedMotion();
  const [copy, setCopy] = useState<{ index: number; text: string } | null>(
    null,
  );
  const amountCents = analysis.summary.amountCents;

  async function copyReply(index: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopy({ index, text: "Copied to clipboard." });
    } catch {
      setCopy({
        index,
        text: "Copy is unavailable. Select and copy the draft text below.",
      });
    }
  }

  return (
    <div>
      <FadeIn className="mb-7 flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-deep">
          <FileCheck2 size={26} />
        </span>
        <div>
          <p className="eyebrow !mb-2">Your document, decoded</p>
          <h1 className="section-title">A clearer next step.</h1>
          <p className="muted mt-2">
            {documentTypeLabel(analysis.documentType)} ·{" "}
            {formatIsoDate(analysis.createdAt)}
          </p>
        </div>
      </FadeIn>
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
        <Lock size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          This free preview is not saved. To keep it, export deadlines, or scan
          another document, create a free account.
        </p>
      </div>
      <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary-deep">
        Every quote below comes from your uploaded document. Check the original
        before you pay or respond.
      </div>
      <Tabs defaultValue="summary">
        <TabsList className="mb-6 grid h-auto! w-full grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:grid-cols-4">
          <TabsTrigger className="h-11!" value="summary">
            Summary
          </TabsTrigger>
          <TabsTrigger className="h-11!" value="deadlines">
            Deadlines
          </TabsTrigger>
          <TabsTrigger className="h-11!" value="actions">
            Actions
          </TabsTrigger>
          <TabsTrigger className="h-11!" value="replies">
            Suggested replies
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <section className="panel">
            <Stagger>
              <StaggerItem>
                <p className="eyebrow">In plain English</p>
                <h2 className="text-2xl font-semibold tracking-tight">
                  {analysis.summary.title}
                </h2>
              </StaggerItem>
              <StaggerItem>
                <p className="muted mt-5 text-lg">
                  {analysis.summary.explanation}
                </p>
              </StaggerItem>
              <StaggerItem>
                <div className="mt-6 rounded-xl bg-muted p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                    <Quote size={15} />
                    From {sourceLabel(analysis.documentType)}
                  </p>
                  <blockquote className="text-sm leading-relaxed">
                    “{analysis.summary.source}”
                  </blockquote>
                </div>
              </StaggerItem>
              <StaggerItem>
                <p className="mt-5 text-sm">
                  <strong>Amount:</strong>{" "}
                  {amountCents === null ? (
                    "Not stated on this document"
                  ) : (
                    <AmountCountUp cents={amountCents} />
                  )}{" "}
                  ·{" "}
                  {analysis.summary.confidence === "high"
                    ? "High confidence"
                    : "Low confidence — verify on your original document"}
                </p>
              </StaggerItem>
              {analysis.summary.codes.length ? (
                <StaggerItem>
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold">Codes found</h3>
                    <ul className="mt-3 space-y-4">
                      {analysis.summary.codes.map((code) => (
                        <li
                          className="rounded-xl border p-4"
                          key={`${code.code}-${code.source}`}
                        >
                          <p className="font-semibold">
                            {code.code}
                            {code.reference ? (
                              <span className="ml-2 font-normal text-muted-foreground">
                                {code.reference.title}
                              </span>
                            ) : null}
                          </p>
                          {code.reference ? (
                            <>
                              <p className="muted mt-2 text-sm">
                                {code.reference.explanation}
                              </p>
                              <p className="muted mt-2 text-xs">
                                {code.reference.verificationHint}
                              </p>
                              <a
                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary-deep underline"
                                href={code.reference.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Reference source <ExternalLink size={12} />
                              </a>
                            </>
                          ) : (
                            <p className="muted mt-2 text-sm">
                              This code is not in our reference tables. Look it
                              up on your original document before acting.
                            </p>
                          )}
                          <blockquote className="mt-3 border-l-2 border-primary pl-3 text-xs leading-relaxed text-muted-foreground">
                            Source: “{code.source}”
                          </blockquote>
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              ) : null}
            </Stagger>
          </section>
        </TabsContent>

        <TabsContent value="deadlines">
          {analysis.deadlines.length ? (
            <Stagger className="space-y-4">
              {analysis.deadlines.map((deadline, index) => {
                const tone = deadlineTone(deadline.daysLeft);
                return (
                  <StaggerItem key={`${deadline.label}-${index}`}>
                    <article
                      className={`panel ${
                        tone === "overdue"
                          ? "border-l-4 border-l-red-600"
                          : tone === "soon"
                            ? "border-l-4 border-l-amber-400"
                            : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <CalendarDays className="mb-4 text-primary-deep" />
                          <h2 className="text-xl font-semibold">
                            {deadline.label}
                          </h2>
                          <p className="mt-2 text-2xl font-semibold">
                            {deadline.date ?? "Date not set"}
                          </p>
                        </div>
                        <motion.span
                          className={`self-start rounded-full px-4 py-2 text-sm font-medium ${
                            tone === "overdue"
                              ? "bg-red-600/10 font-semibold text-red-700"
                              : tone === "soon"
                                ? "bg-accent/25"
                                : "bg-muted text-muted-foreground"
                          }`}
                          initial={false}
                          animate={
                            tone === "overdue" && !reduceMotion
                              ? { scale: [1, 1.015, 1] }
                              : { scale: 1 }
                          }
                          transition={{
                            duration: MOTION_DURATION_SLOW,
                            ease: MOTION_EASE_OUT_EXPO,
                            repeat: tone === "overdue" && !reduceMotion ? 1 : 0,
                          }}
                        >
                          {deadlineBadge(deadline.daysLeft, deadline.basis)}
                        </motion.span>
                      </div>
                      <p className="muted mt-5 text-sm">
                        {deadline.derivation ??
                          "We could not confirm this date. Check the date printed on your original document."}
                      </p>
                      <blockquote className="mt-4 border-l-2 border-primary pl-4 text-sm leading-relaxed">
                        Source: “{deadline.source}”
                      </blockquote>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          ) : (
            <section className="panel">
              <h2 className="text-xl font-semibold">No deadline found</h2>
              <p className="muted mt-3">
                We did not find a response date in this document. Check your
                original for any date or “respond by” language.
              </p>
            </section>
          )}
        </TabsContent>

        <TabsContent value="actions">
          <section className="panel">
            <h2 className="mb-6 text-xl font-semibold">Your next steps</h2>
            {analysis.actions.length ? (
              <ol className="space-y-7">
                {analysis.actions.map((action, index) => (
                  <ActionStep
                    key={`${action.step}-${index}`}
                    index={index}
                    step={action.step}
                    howTo={action.howTo}
                    urgency={
                      action.urgency === "soon"
                        ? "Start here"
                        : "Then follow up"
                    }
                  />
                ))}
              </ol>
            ) : (
              <p className="muted">
                We did not find a specific action to take. Review the original
                document to decide your next step.
              </p>
            )}
          </section>
        </TabsContent>

        <TabsContent value="replies">
          <section className="panel">
            <p className="eyebrow">A starting point, in your words</p>
            {analysis.replies.length ? (
              <Stagger>
                {analysis.replies.map((reply, index) => (
                  <StaggerItem key={`${reply.scenario}-${index}`}>
                    <div>
                      <h2 className="text-xl font-semibold">
                        {reply.scenario}
                      </h2>
                      <p className="muted mt-2 text-sm">
                        Review and personalize this draft before sending.
                        Nothing is sent for you.
                      </p>
                      <div className="mt-5 whitespace-pre-wrap rounded-xl border bg-muted/40 p-5 leading-relaxed">
                        {reply.draftText}
                      </div>
                      <button
                        className="button-secondary mt-5"
                        onClick={() => void copyReply(index, reply.draftText)}
                      >
                        <motion.span
                          key={
                            copy?.index === index &&
                            copy.text.startsWith("Copied")
                              ? "copied"
                              : "idle"
                          }
                          className="inline-flex"
                          initial={
                            reduceMotion ? false : { scale: 0.7, opacity: 0 }
                          }
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            duration: MOTION_DURATION_FAST,
                            ease: MOTION_EASE_OUT_EXPO,
                          }}
                        >
                          {copy?.index === index &&
                          copy.text.startsWith("Copied") ? (
                            <Check size={16} />
                          ) : (
                            <Copy size={16} />
                          )}
                        </motion.span>
                        Copy draft
                      </button>
                      <p
                        role="status"
                        className="mt-3 text-sm text-primary-deep"
                      >
                        {copy?.index === index ? copy.text : ""}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <p className="muted mt-3">
                No reply draft was generated for this document.
              </p>
            )}
          </section>
        </TabsContent>
      </Tabs>

      <div className="mt-7">
        <SignUpCta />
      </div>
      <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
        PostParse is not legal, medical, or tax advice.
      </p>
    </div>
  );
}
