"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Camera, FileText, Upload, X } from "lucide-react";
import { ProcessingScan } from "@/components/postparse/processing-scan";
import {
  AnonymousResults,
  SignUpCta,
} from "@/components/postparse/anonymous-results";
import { TurnstileWidget } from "@/components/postparse/turnstile-widget";
import { FadeIn } from "@/components/motion/FadeIn";
import {
  MOTION_DURATION_SLOW,
  MOTION_EASE_OUT_EXPO,
  MOTION_SPRING,
} from "@/components/motion/tokens";
import {
  analyzeClient,
  ApiClientError,
  validateUpload,
  type AnonymousAnalysis,
  type Stage,
} from "@/lib/postparse/analyze-client";

export function TryClient({
  turnstileSiteKey,
}: {
  turnstileSiteKey: string | null;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [limited, setLimited] = useState(false);
  const [stage, setStage] = useState<Stage | null>(null);
  const [dragging, setDragging] = useState(false);
  const [receivedAt, setReceivedAt] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [turnstileNonce, setTurnstileNonce] = useState(0);
  const [result, setResult] = useState<AnonymousAnalysis | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const reduceMotion = useReducedMotion();

  // Native date inputs need today's date as their max, but computing it during
  // render would break hydration. Set it (and the default) on the DOM node.
  const limitReceivedInput = useCallback((node: HTMLInputElement | null) => {
    if (!node) return;
    node.max = new Date().toISOString().slice(0, 10);
    setReceivedAt((value) => value || node.max);
  }, []);

  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function select(files: FileList | null) {
    if (stage) return;
    setError("");
    setLimited(false);
    if (!files?.length) return;
    if (files.length !== 1) {
      setError("Choose one file at a time.");
      return;
    }
    const selected = files[0];
    const message = validateUpload(selected);
    if (message) {
      setError(message);
      return;
    }
    setPreview(
      ["image/jpeg", "image/png"].includes(selected.type)
        ? URL.createObjectURL(selected)
        : null,
    );
    setFile(selected);
  }

  async function decode() {
    if (!file) return;
    const abort = new AbortController();
    controller.current = abort;
    setError("");
    setLimited(false);
    try {
      const analyzed = await analyzeClient.analyzeAnonymous(
        file,
        { receivedAt: receivedAt || null, turnstileToken: token ?? "" },
        setStage,
        abort.signal,
      );
      setResult(analyzed);
      setStage(null);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setStage(null);
      // Turnstile tokens are single-use; re-verify before the next attempt.
      setToken(null);
      setTurnstileNonce((nonce) => nonce + 1);
      if (cause instanceof ApiClientError) {
        if (cause.code === "RATE_LIMITED") {
          setLimited(true);
          return;
        }
        setError(cause.message);
        return;
      }
      setError("We could not finish this analysis. Please try again.");
    }
  }

  function cancel() {
    controller.current?.abort();
    setStage(null);
  }

  return (
    <main className="min-h-[70vh] bg-muted/40 py-10">
      <div className="container-page max-w-3xl">
        {!result ? (
          <Link
            className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
            href="/"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>
        ) : null}

        {result ? (
          <AnonymousResults analysis={result} />
        ) : (
          <>
            <FadeIn>
              <p className="eyebrow">Try it before you sign up</p>
              <h1 className="section-title">
                One free scan. No account needed.
              </h1>
              <p className="muted mt-3">
                Add a clear photo or PDF of your bill or letter. You will get
                the same plain-English decode members get.
              </p>
              <p className="mt-5 rounded-xl bg-primary/5 p-4 text-sm text-primary-deep">
                Your document is analyzed and the result is shown to you once.
                This free preview is not saved: no copy of your document or its
                analysis is kept after you leave this page.
              </p>
            </FadeIn>

            <FadeIn delay={0.1}>
              <section className="panel mt-7">
                <input
                  className="sr-only"
                  tabIndex={-1}
                  aria-label="Select document"
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/heic,image/heif,application/pdf"
                  onChange={(event) => {
                    select(event.target.files);
                    event.target.value = "";
                  }}
                />
                <input
                  className="sr-only"
                  tabIndex={-1}
                  aria-label="Take a photo"
                  ref={cameraInput}
                  type="file"
                  accept="image/jpeg,image/png,image/heic,image/heif"
                  capture="environment"
                  onChange={(event) => {
                    select(event.target.files);
                    event.target.value = "";
                  }}
                />
                {!file ? (
                  <motion.div
                    ref={zone}
                    className={`rounded-2xl border-2 border-dashed px-4 py-12 text-center transition-colors ${
                      dragging
                        ? "border-primary bg-primary/10"
                        : "border-border bg-muted/30"
                    }`}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragging(false);
                      select(event.dataTransfer.files);
                      if (!reduceMotion && zone.current) {
                        void animate(
                          zone.current,
                          { scale: [1, 1.02, 1] },
                          {
                            duration: MOTION_DURATION_SLOW,
                            ease: MOTION_EASE_OUT_EXPO,
                          },
                        );
                      }
                    }}
                  >
                    <motion.div
                      className="mx-auto mb-5 w-fit"
                      animate={
                        reduceMotion ? undefined : { y: dragging ? -4 : 0 }
                      }
                      transition={MOTION_SPRING}
                    >
                      <Upload className="text-primary-deep" size={34} />
                    </motion.div>
                    <h2 className="text-xl font-semibold">
                      Drop your document here
                    </h2>
                    <p className="muted mt-2 text-sm">
                      JPG, PNG, HEIC, or PDF · Up to 10 MB
                    </p>
                    <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                      <button
                        className="button-primary"
                        onClick={() => fileInput.current?.click()}
                      >
                        Choose a file
                      </button>
                      <button
                        className="button-secondary"
                        onClick={() => cameraInput.current?.click()}
                      >
                        <Camera size={17} />
                        Take a photo
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <>
                    <div className="mb-5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold">
                          Check your document
                        </h2>
                        <p className="mt-1 break-all text-sm text-muted-foreground">
                          {file.name} · {(file.size / 1024 / 1024).toFixed(2)}{" "}
                          MB
                        </p>
                      </div>
                      <button
                        aria-label="Remove document"
                        className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted disabled:opacity-50"
                        disabled={!!stage}
                        onClick={() => {
                          setFile(null);
                          setPreview(null);
                          setError("");
                          setLimited(false);
                        }}
                      >
                        <X size={20} />
                      </button>
                    </div>
                    {stage ? (
                      <ProcessingScan
                        preview={preview}
                        stage={stage}
                        onCancel={cancel}
                      />
                    ) : (
                      <>
                        {preview ? (
                          <div className="relative h-72 overflow-hidden rounded-xl bg-muted">
                            <Image
                              src={preview}
                              alt="Your selected document preview"
                              fill
                              unoptimized
                              className="object-contain"
                              onError={() => {
                                setPreview(null);
                                setError(
                                  "This image could not be previewed. Try a different photo if it looks damaged.",
                                );
                              }}
                            />
                          </div>
                        ) : (
                          <div className="rounded-xl bg-muted px-5 py-12 text-center">
                            <FileText
                              size={42}
                              className="mx-auto text-primary-deep"
                            />
                            <p className="mt-4 text-sm">
                              {file.type === "application/pdf"
                                ? "PDF selected. Check that every page is clear in your PDF viewer."
                                : file.type === "image/heic" ||
                                    file.type === "image/heif"
                                  ? "HEIC preview is unavailable here. You can continue or choose a JPG."
                                  : "Image preview is unavailable. Choose another file if this image is damaged."}
                            </p>
                          </div>
                        )}
                        <p className="muted mt-4 text-sm">
                          Make sure the full page is visible and the text is
                          easy to read.
                        </p>
                        <div className="mt-6 rounded-xl border bg-white p-4">
                          <label
                            className="block text-sm font-semibold"
                            htmlFor="received-at"
                          >
                            When did you receive this?
                          </label>
                          <input
                            className="mt-2 h-11 w-full rounded-lg border bg-white px-3"
                            id="received-at"
                            type="date"
                            ref={limitReceivedInput}
                            value={receivedAt}
                            disabled={!!stage}
                            onChange={(event) =>
                              setReceivedAt(event.target.value)
                            }
                          />
                          <p className="muted mt-2 text-xs">
                            Appeal deadlines count from this day. It is
                            prefilled with today; change it if the letter
                            arrived earlier.
                          </p>
                        </div>
                        <div className="mt-6">
                          {turnstileSiteKey ? (
                            <>
                              <p className="mb-2 text-sm font-semibold">
                                Quick check
                              </p>
                              <TurnstileWidget
                                key={turnstileNonce}
                                siteKey={turnstileSiteKey}
                                onToken={setToken}
                              />
                            </>
                          ) : (
                            <p
                              role="alert"
                              className="rounded-lg bg-accent/20 p-3 text-sm"
                            >
                              Free analysis without an account is temporarily
                              unavailable.
                            </p>
                          )}
                        </div>
                        <button
                          className="button-primary mt-7 w-full"
                          onClick={() => void decode()}
                          disabled={!turnstileSiteKey || !token}
                        >
                          Decode it free
                        </button>
                      </>
                    )}
                  </>
                )}
                {limited ? (
                  <div className="mt-5">
                    <p
                      role="alert"
                      className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm"
                    >
                      You have used today&apos;s free analysis. Your next free
                      analysis is available tomorrow.
                    </p>
                    <div className="mt-4">
                      <SignUpCta />
                    </div>
                  </div>
                ) : null}
                {error ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg bg-accent/20 p-3 text-sm"
                  >
                    {error}
                  </p>
                ) : null}
              </section>
            </FadeIn>
            <p className="muted mt-5 text-center text-xs">
              Keep your original letter. Your source is always the final word.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
