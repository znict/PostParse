"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  FileText,
  Upload,
  X,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  analyzeClient,
  ApiClientError,
  validateUpload,
  type Stage,
} from "@/lib/postparse/analyze-client";

const stages: Stage[] = ["uploading", "reading", "decoding", "done"];

const STAGE_LABELS: Record<Stage, string> = {
  uploading: "Uploading your document",
  reading: "Reading the page",
  decoding: "Decoding the details",
  done: "Done",
};

export default function ScanPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [paywall, setPaywall] = useState(false);
  const [stage, setStage] = useState<Stage | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  const router = useRouter();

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
    setPaywall(false);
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
    setPaywall(false);
    try {
      const result = await analyzeClient.analyze(file, setStage, abort.signal);
      router.push(`/app/analysis/${result.id}`);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setStage(null);
      if (cause instanceof ApiClientError) {
        if (cause.code === "QUOTA_EXCEEDED") {
          setPaywall(true);
          return;
        }
        if (cause.code === "UNAUTHENTICATED") {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Full navigation is required so Auth.js can re-evaluate the session cookie.
          window.location.assign("/signin?next=/app/scan");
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
        <Link
          className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
          href="/app"
        >
          <ArrowLeft size={16} />
          Your dashboard
        </Link>
        <p className="eyebrow">One document. A little more clarity.</p>
        <h1 className="section-title">Let’s make sense of it.</h1>
        <p className="muted mt-3">
          Add a clear photo or PDF of your bill or letter.
        </p>
        <p className="mt-5 rounded-xl bg-primary/5 p-4 text-sm text-primary-deep">
          Your document is uploaded to PostParse so it can be analyzed and kept
          in your history. It is stored privately. Delete your account to remove
          it.
        </p>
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
            <div
              className={`rounded-2xl border-2 border-dashed px-4 py-12 text-center ${dragging ? "border-primary bg-primary/10" : "border-border bg-muted/30"}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                select(event.dataTransfer.files);
              }}
            >
              <Upload className="mx-auto mb-5 text-primary-deep" size={34} />
              <h2 className="text-xl font-semibold">Drop your document here</h2>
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
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">Check your document</h2>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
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
                    setPaywall(false);
                  }}
                >
                  <X size={20} />
                </button>
              </div>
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
                  <FileText size={42} className="mx-auto text-primary-deep" />
                  <p className="mt-4 text-sm">
                    {file.type === "application/pdf"
                      ? "PDF selected. Check that every page is clear in your PDF viewer."
                      : file.type === "image/heic" || file.type === "image/heif"
                        ? "HEIC preview is unavailable here. You can continue or choose a JPG."
                        : "Image preview is unavailable. Choose another file if this image is damaged."}
                  </p>
                </div>
              )}
              <p className="muted mt-4 text-sm">
                Make sure the full page is visible and the text is easy to read.
              </p>
              {stage ? (
                <div className="mt-7" role="status" aria-live="polite">
                  <p className="mb-4 text-sm font-semibold">
                    {STAGE_LABELS[stage]}
                  </p>
                  <Progress
                    value={((stages.indexOf(stage) + 1) / stages.length) * 100}
                    aria-label={`Analysis progress: ${STAGE_LABELS[stage]}`}
                  />
                  <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-xs capitalize">
                    {stages.map((item, index) => (
                      <li
                        className={
                          index <= stages.indexOf(stage)
                            ? "text-primary-deep"
                            : "text-muted-foreground"
                        }
                        key={item}
                      >
                        {index < stages.indexOf(stage) && (
                          <Check size={12} className="mx-auto" />
                        )}
                        {item}
                      </li>
                    ))}
                  </ol>
                  <button
                    className="button-secondary mt-6 w-full"
                    onClick={cancel}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  className="button-primary mt-7 w-full"
                  onClick={() => void decode()}
                >
                  Decode it
                </button>
              )}
            </>
          )}
          {paywall ? (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-primary/30 bg-primary/5 p-5"
            >
              <h2 className="text-lg font-semibold">
                You have used all 3 free analyses this month
              </h2>
              <p className="muted mt-2 text-sm">
                Your free analyses reset at the start of next month. PostParse
                Pro is $4.99/month for unlimited analyses.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Link className="button-primary" href="/pricing">
                  See PostParse Pro <ArrowRight size={16} />
                </Link>
                <Link className="button-secondary" href="/app">
                  Back to dashboard
                </Link>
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
        <p className="muted mt-5 text-center text-xs">
          Keep your original letter. Your source is always the final word.
        </p>
      </div>
    </main>
  );
}
