"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  FileCheck2,
  Quote,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyzeClient, ApiClientError, type Analysis } from "@/lib/postparse/analyze-client";
import {
  deadlineBadge,
  documentTypeLabel,
  formatCents,
  formatIsoDate,
} from "@/lib/postparse/display";

function sourceLabel(type: Analysis["documentType"]) {
  return type === "unknown" ? "your document" : `your ${documentTypeLabel(type).toLowerCase()}`;
}

export default function Results({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [state, setState] = useState<
    "loading" | "ready" | "missing" | "error"
  >("loading");
  const [copy, setCopy] = useState("");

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
        if (cause instanceof ApiClientError && cause.code === "UNAUTHENTICATED") {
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

  async function copyReply(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("Copied to clipboard.");
    } catch {
      setCopy("Copy is unavailable. Select and copy the draft text below.");
    }
  }

  const amount = analysis ? formatCents(analysis.summary.amountCents) : null;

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
            <div className="mb-7 flex items-start gap-4">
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
            </div>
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
                  <p className="eyebrow">In plain English</p>
                  <h2 className="text-2xl font-semibold tracking-tight">
                    {analysis.summary.title}
                  </h2>
                  <p className="muted mt-5 text-lg">
                    {analysis.summary.explanation}
                  </p>
                  <div className="mt-6 rounded-xl bg-muted p-5">
                    <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                      <Quote size={15} />
                      From {sourceLabel(analysis.documentType)}
                    </p>
                    <blockquote className="text-sm leading-relaxed">
                      “{analysis.summary.source}”
                    </blockquote>
                  </div>
                  <p className="mt-5 text-sm">
                    <strong>Amount:</strong>{" "}
                    {amount
                      ? amount
                      : "Not stated on this document"}{" "}
                    ·{" "}
                    {analysis.summary.confidence === "high"
                      ? "High confidence"
                      : "Low confidence — verify on your original document"}
                  </p>
                  {analysis.summary.codes.length ? (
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
                                This code is not in our reference tables. Look
                                it up on your original document before acting.
                              </p>
                            )}
                            <blockquote className="mt-3 border-l-2 border-primary pl-3 text-xs leading-relaxed text-muted-foreground">
                              Source: “{code.source}”
                            </blockquote>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </section>
              </TabsContent>

              <TabsContent value="deadlines">
                {analysis.deadlines.length ? (
                  <section className="space-y-4">
                    {analysis.deadlines.map((deadline, index) => (
                      <article
                        className="panel"
                        key={`${deadline.label}-${index}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <CalendarDays className="mb-4 text-primary-deep" />
                            <h2 className="text-xl font-semibold">
                              {deadline.label}
                            </h2>
                            <p className="mt-2 text-2xl font-semibold">
                              {deadline.date ?? "Date not stated"}
                            </p>
                          </div>
                          <span className="rounded-full bg-accent/25 px-4 py-2 text-sm font-medium">
                            {deadlineBadge(deadline.daysLeft)}
                          </span>
                        </div>
                        <p className="muted mt-5 text-sm">
                          {deadline.derivation ??
                            "We could not confirm this date. Check the date printed on your original document."}
                        </p>
                        <blockquote className="mt-4 border-l-2 border-primary pl-4 text-sm leading-relaxed">
                          Source: “{deadline.source}”
                        </blockquote>
                      </article>
                    ))}
                  </section>
                ) : (
                  <section className="panel">
                    <h2 className="text-xl font-semibold">
                      No deadline found
                    </h2>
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
                        <li className="flex gap-4" key={`${action.step}-${index}`}>
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary-deep">
                            {index + 1}
                          </span>
                          <div>
                            <h3 className="font-semibold">{action.step}</h3>
                            <p className="muted mt-2">{action.howTo}</p>
                            <span className="mt-2 inline-block text-xs font-semibold uppercase tracking-wider text-primary-deep">
                              {action.urgency === "soon"
                                ? "Start here"
                                : "Then follow up"}
                            </span>
                          </div>
                        </li>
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
                    analysis.replies.map((reply, index) => (
                      <div key={`${reply.scenario}-${index}`}>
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
                          onClick={() => void copyReply(reply.draftText)}
                        >
                          {copy.startsWith("Copied") ? (
                            <Check size={16} />
                          ) : (
                            <Copy size={16} />
                          )}
                          Copy draft
                        </button>
                        <p
                          role="status"
                          className="mt-3 text-sm text-primary-deep"
                        >
                          {copy}
                        </p>
                      </div>
                    ))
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
              <Link href="/app/scan" className="button-secondary">
                Scan another document
              </Link>
            </div>
          </>
        )}
        <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
          PostParse is not legal, medical, or tax advice.
        </p>
      </div>
    </main>
  );
}
