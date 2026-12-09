"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  Quote,
  Trash2,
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
import {
  accountClient,
  analyzeClient,
  ApiClientError,
  type Analysis,
} from "@/lib/postparse/analyze-client";
import {
  deadlineBadge,
  deadlineCalendarLinks,
  deadlineTone,
  documentTypeLabel,
  formatIsoDate,
} from "@/lib/postparse/display";

function sourceLabel(type: Analysis["documentType"]) {
  return type === "unknown"
    ? "your document"
    : `your ${documentTypeLabel(type).toLowerCase()}`;
}

export default function Results({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">(
    "loading",
  );
  const [copy, setCopy] = useState<{ index: number; text: string } | null>(
    null,
  );
  const [receivedEditing, setReceivedEditing] = useState(false);
  const [receivedValue, setReceivedValue] = useState("");
  const [receivedBusy, setReceivedBusy] = useState(false);
  const [receivedError, setReceivedError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Set on the DOM node instead of in render so SSR and hydration agree.
  const limitDateInput = useCallback((node: HTMLInputElement | null) => {
    if (node) node.max = new Date().toISOString().slice(0, 10);
  }, []);

  useEffect(() => {
    let active = true;
    analyzeClient
      .getAnalysis(id)
      .then((result) => {
        if (!active) return;
        setAnalysis(result);
        setState(result ? "ready" : "missing");
      })
      .catch((cause) => {
        if (!active) return;
        if (
          cause instanceof ApiClientError &&
          cause.code === "UNAUTHENTICATED"
        ) {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Full navigation is required so Auth.js can re-evaluate the session cookie.
          window.location.assign("/signin?next=/app");
          return;
        }
        setState("error");
      });
    return () => {
      active = false;
    };
  }, [id]);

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

  async function saveReceivedDate() {
    if (!analysis || receivedBusy) return;
    setReceivedBusy(true);
    setReceivedError("");
    try {
      await accountClient.updateReceivedAt(
        analysis.documentId,
        receivedValue || null,
      );
      const updated = await analyzeClient.getAnalysis(id);
      if (updated) setAnalysis(updated);
      setReceivedEditing(false);
    } catch (cause) {
      setReceivedError(
        cause instanceof ApiClientError
          ? cause.message
          : "We could not save that date. Please try again.",
      );
    } finally {
      setReceivedBusy(false);
    }
  }

  async function deleteDocument() {
    if (!analysis || deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await accountClient.deleteDocument(analysis.documentId);
      router.push("/app");
    } catch (cause) {
      setDeleteError(
        cause instanceof ApiClientError
          ? cause.message
          : "We could not delete this document. Please try again.",
      );
      setDeleteBusy(false);
    }
  }

  const amountCents = analysis?.summary.amountCents ?? null;

  return (
    <main className="min-h-[70vh] bg-muted/40 py-10">
      <div className="container-page max-w-4xl">
        <Link
          href="/app"
          className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
        >
          <ArrowLeft size={16} />
          Your dashboard
        </Link>
        {state !== "ready" || !analysis ? (
          <section className="panel">
            <h1 className="section-title">
              {state === "loading"
                ? "Opening your explanation…"
                : state === "missing"
                  ? "We couldn’t find that analysis."
                  : "Your analysis could not load."}
            </h1>
            <p role="status" className="muted mt-4">
              {state === "loading"
                ? "Just a moment."
                : "Go back to your dashboard or scan a new document."}
            </p>
            {state !== "loading" ? (
              <Link className="button-secondary mt-6" href="/app">
                Back to dashboard
              </Link>
            ) : null}
          </section>
        ) : (
          <>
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
            <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary-deep">
              Every quote below comes from your uploaded document. Check the
              original before you pay or respond.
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
                                      Reference source{" "}
                                      <ExternalLink size={12} />
                                    </a>
                                  </>
                                ) : (
                                  <p className="muted mt-2 text-sm">
                                    This code is not in our reference tables.
                                    Look it up on your original document before
                                    acting.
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
                <section className="panel mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="eyebrow">Your received date</p>
                      <p className="text-sm">
                        {analysis.receivedAt ? (
                          <>
                            You received this on{" "}
                            <strong>
                              {formatIsoDate(analysis.receivedAt)}
                            </strong>
                            .
                          </>
                        ) : (
                          "Not set. Appeal windows count from the day you received the letter."
                        )}
                      </p>
                    </div>
                    {!receivedEditing ? (
                      <button
                        className="button-secondary !px-4 !py-2"
                        onClick={() => {
                          setReceivedValue(
                            analysis.receivedAt?.slice(0, 10) ?? "",
                          );
                          setReceivedError("");
                          setReceivedEditing(true);
                        }}
                      >
                        {analysis.receivedAt ? "Change date" : "Add date"}
                      </button>
                    ) : null}
                  </div>
                  {receivedEditing ? (
                    <div className="mt-4">
                      <div className="flex flex-wrap items-end gap-3">
                        <div>
                          <label
                            className="mb-1 block text-xs font-semibold"
                            htmlFor="received-at"
                          >
                            When did you receive this?
                          </label>
                          <input
                            className="h-11 rounded-lg border bg-white px-3"
                            id="received-at"
                            type="date"
                            ref={limitDateInput}
                            value={receivedValue}
                            onChange={(event) =>
                              setReceivedValue(event.target.value)
                            }
                          />
                        </div>
                        <button
                          className="button-primary !min-h-11 !px-4"
                          onClick={() => void saveReceivedDate()}
                          disabled={receivedBusy}
                        >
                          {receivedBusy ? "Saving…" : "Save date"}
                        </button>
                        <button
                          className="button-secondary !min-h-11 !px-4"
                          onClick={() => setReceivedEditing(false)}
                          disabled={receivedBusy}
                        >
                          Cancel
                        </button>
                      </div>
                      <p className="muted mt-2 text-xs">
                        We recalculate every deadline from this date. Leave it
                        blank to keep a labeled range instead of one date.
                      </p>
                      {receivedError ? (
                        <p
                          role="alert"
                          className="mt-3 rounded-lg bg-accent/20 p-3 text-sm"
                        >
                          {receivedError}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </section>

                {analysis.deadlines.length ? (
                  <>
                    {analysis.deadlines.some((deadline) => deadline.date) ? (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                          Add these dates to your calendar. Each event reminds
                          you 7 days and 1 day before.
                        </p>
                        <a
                          className="button-secondary"
                          href={`/api/analysis/${analysis.id}/calendar.ics`}
                          download
                        >
                          <Download size={16} />
                          Download .ics
                        </a>
                      </div>
                    ) : null}
                    <Stagger className="space-y-4">
                      {analysis.deadlines.map((deadline, index) => {
                        const links = deadlineCalendarLinks(deadline);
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
                                    repeat:
                                      tone === "overdue" && !reduceMotion
                                        ? 1
                                        : 0,
                                  }}
                                >
                                  {deadlineBadge(
                                    deadline.daysLeft,
                                    deadline.basis,
                                  )}
                                </motion.span>
                              </div>
                              <p className="muted mt-5 text-sm">
                                {deadline.derivation ??
                                  "We could not confirm this date. Check the date printed on your original document."}
                              </p>
                              <blockquote className="mt-4 border-l-2 border-primary pl-4 text-sm leading-relaxed">
                                Source: “{deadline.source}”
                              </blockquote>
                              {links ? (
                                <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-primary-deep">
                                  <a
                                    className="inline-flex items-center gap-1 underline"
                                    href={links.google}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Add to Google Calendar{" "}
                                    <ExternalLink size={12} />
                                  </a>
                                  <a
                                    className="inline-flex items-center gap-1 underline"
                                    href={links.outlook}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Add to Outlook <ExternalLink size={12} />
                                  </a>
                                </div>
                              ) : null}
                            </article>
                          </StaggerItem>
                        );
                      })}
                    </Stagger>
                  </>
                ) : (
                  <section className="panel">
                    <h2 className="text-xl font-semibold">No deadline found</h2>
                    <p className="muted mt-3">
                      We did not find a response date in this document. Check
                      your original for any date or “respond by” language.
                    </p>
                  </section>
                )}
              </TabsContent>

              <TabsContent value="actions">
                <section className="panel">
                  <h2 className="mb-6 text-xl font-semibold">
                    Your next steps
                  </h2>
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
                      We did not find a specific action to take. Review the
                      original document to decide your next step.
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
                              onClick={() =>
                                void copyReply(index, reply.draftText)
                              }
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
                                  reduceMotion
                                    ? false
                                    : { scale: 0.7, opacity: 0 }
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
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Keep your original letter handy.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/app/scan" className="button-secondary">
                  Scan another document
                </Link>
                {deleteConfirm ? (
                  <span className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">
                      Delete this document and its analysis?
                    </span>
                    <button
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-accent px-4 py-2 font-semibold text-primary-deep disabled:opacity-60"
                      onClick={() => void deleteDocument()}
                      disabled={deleteBusy}
                    >
                      <Trash2 size={16} />
                      {deleteBusy ? "Deleting…" : "Yes, delete"}
                    </button>
                    <button
                      className="button-secondary !min-h-11 !px-4"
                      onClick={() => setDeleteConfirm(false)}
                      disabled={deleteBusy}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-muted"
                    onClick={() => {
                      setDeleteError("");
                      setDeleteConfirm(true);
                    }}
                  >
                    <Trash2 size={16} />
                    Delete document
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Deleting removes the original file and this analysis. It does not
              restore a free analysis to your monthly allowance.
            </p>
            {deleteError ? (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-accent/20 p-3 text-sm"
              >
                {deleteError}
              </p>
            ) : null}
          </>
        )}
        <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
          PostParse is not legal, medical, or tax advice.
        </p>
      </div>
    </main>
  );
}
