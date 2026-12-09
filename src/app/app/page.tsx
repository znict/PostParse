"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  FileText,
  LoaderCircle,
  Plus,
  ScanLine,
  Trash2,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/motion/FadeIn";
import {
  MOTION_DURATION_BASE,
  MOTION_EASE_OUT_EXPO,
  MOTION_STAGGER_STEP,
} from "@/components/motion/tokens";
import {
  accountClient,
  analyzeClient,
  ApiClientError,
  billingClient,
  type Analysis,
  type UsageSummary,
} from "@/lib/postparse/analyze-client";
import { documentTypeLabel, formatIsoDate } from "@/lib/postparse/display";

type DashboardData = { items: Analysis[]; usage: UsageSummary };

function CheckoutNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("checkout") !== "success") return null;
  return (
    <p
      role="status"
      className="mb-8 rounded-xl border border-primary/20 bg-primary/5 px-5 py-3 text-sm text-primary-deep"
    >
      Payment received. Your Pro plan turns on as soon as Stripe confirms it —
      refresh in a moment if it still shows Free.
    </p>
  );
}

export default function Dashboard() {
  const reduceMotion = useReducedMotion();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [portalBusy, setPortalBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([analyzeClient.history(), analyzeClient.usage()])
      .then(([items, usage]) => {
        if (active) setData({ items, usage });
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
        setError(
          cause instanceof ApiClientError
            ? cause.message
            : "We could not load your dashboard. Please reload to try again.",
        );
      });
    return () => {
      active = false;
    };
  }, []);

  async function openPortal() {
    if (portalBusy) return;
    setPortalBusy(true);
    setNotice("");
    try {
      const { url } = await billingClient.portal();
      window.location.assign(url);
    } catch (cause) {
      setNotice(
        cause instanceof ApiClientError
          ? cause.message
          : "We could not open the billing portal. Please try again.",
      );
      setPortalBusy(false);
    }
  }

  async function removeDocument(item: Analysis) {
    if (deletingId) return;
    setDeletingId(item.id);
    setNotice("");
    try {
      await accountClient.deleteDocument(item.documentId);
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.filter((entry) => entry.id !== item.id),
            }
          : current,
      );
      setConfirmDelete(null);
      setNotice("That document and its analysis were deleted.");
    } catch (cause) {
      setNotice(
        cause instanceof ApiClientError
          ? cause.message
          : "We could not delete that document. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  const usage = data?.usage;
  const isPro = usage?.plan === "pro";

  return (
    <main className="min-h-[70vh] bg-muted/40 py-12">
      <div className="container-page">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Your dashboard</p>
            <h1 className="section-title">A clearer picture starts here.</h1>
            <p className="muted mt-3">
              Your bills, explained. Your next steps, in one place.
            </p>
          </div>
          <Link className="button-primary" href="/app/scan">
            <Plus size={18} />
            Scan a bill
          </Link>
        </div>

        <Suspense fallback={null}>
          <CheckoutNotice />
        </Suspense>

        {notice ? (
          <p
            role="status"
            className="mb-8 rounded-xl border border-primary/20 bg-primary/5 px-5 py-3 text-sm text-primary-deep"
          >
            {notice}
          </p>
        ) : null}

        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
          <section className="panel">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Your recent analyses</h2>
              <FileText size={20} className="text-muted-foreground" />
            </div>
            {error ? (
              <p role="alert" className="py-12">
                {error}
              </p>
            ) : !data ? (
              <div
                role="status"
                aria-label="Loading your dashboard"
                className="mt-6 divide-y"
              >
                {[0, 1, 2].map((row) => (
                  <div
                    className="flex items-center justify-between gap-4 py-5"
                    key={row}
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="size-8 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : data.items.length ? (
              <ul className="mt-6 divide-y">
                {data.items.map((item, index) => (
                  <motion.li
                    className="flex items-center gap-2"
                    key={item.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: MOTION_DURATION_BASE,
                      ease: MOTION_EASE_OUT_EXPO,
                      delay: reduceMotion ? 0 : index * MOTION_STAGGER_STEP,
                    }}
                  >
                    <Link
                      className="group flex flex-1 items-center justify-between gap-4 py-5"
                      href={`/app/analysis/${item.id}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {item.summary.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {documentTypeLabel(item.documentType)} ·{" "}
                          {formatIsoDate(item.createdAt)}
                        </p>
                      </div>
                      <ArrowRight
                        size={18}
                        className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
                      />
                    </Link>
                    {confirmDelete === item.id ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs">
                        <span className="text-muted-foreground">Delete?</span>
                        <button
                          className="min-h-9 rounded-lg px-2 font-semibold text-primary-deep disabled:opacity-60"
                          onClick={() => void removeDocument(item)}
                          disabled={deletingId === item.id}
                        >
                          {deletingId === item.id ? "Deleting…" : "Yes"}
                        </button>
                        <button
                          className="min-h-9 rounded-lg px-2"
                          onClick={() => setConfirmDelete(null)}
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        aria-label={`Delete ${item.summary.title}`}
                        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                        onClick={() => setConfirmDelete(item.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </motion.li>
                ))}
              </ul>
            ) : (
              <FadeIn className="py-14 text-center">
                <span className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/5 text-primary-deep">
                  <ScanLine size={30} />
                </span>
                <h3 className="text-lg font-semibold">
                  A fresh start for your paperwork
                </h3>
                <p className="muted mx-auto mt-2 max-w-sm">
                  Scan your first bill or letter. Your explanations and next
                  steps will appear here.
                </p>
                <Link className="button-secondary mt-6" href="/app/scan">
                  Scan my first bill <ArrowRight size={16} />
                </Link>
              </FadeIn>
            )}
          </section>

          <aside className="space-y-6">
            <FadeIn
              key={
                usage ? (isPro || usage.unlimited ? "pro" : "free") : "loading"
              }
            >
              <section className="panel">
                {!usage ? (
                  <>
                    <p className="eyebrow">Your plan</p>
                    <p role="status" className="muted mt-4 text-sm">
                      Loading your usage…
                    </p>
                  </>
                ) : isPro || usage.unlimited ? (
                  <>
                    <p className="eyebrow">PostParse Pro</p>
                    <h2 className="text-xl font-semibold">
                      Unlimited analyses
                    </h2>
                    <p className="muted mt-4 text-sm">
                      Your Pro plan is active. Scan as many documents as you
                      need.
                    </p>
                    <button
                      className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-deep disabled:opacity-70"
                      onClick={() => void openPortal()}
                      disabled={portalBusy}
                      aria-busy={portalBusy}
                    >
                      {portalBusy ? (
                        <>
                          Opening portal
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 motion-safe:animate-spin"
                          />
                        </>
                      ) : (
                        <>
                          Manage subscription <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="eyebrow">Free plan</p>
                    <h2 className="text-xl font-semibold">
                      {usage.quotaExceeded
                        ? "You have used this month’s free analyses"
                        : "Room for a little clarity"}
                    </h2>
                    <p className="mt-5 text-sm">
                      {usage.count} of {usage.limit} free analyses this month
                    </p>
                    <Progress
                      aria-label="Monthly analysis usage"
                      className="mt-3"
                      value={Math.min(100, (usage.count / usage.limit) * 100)}
                    />
                    <p className="muted mt-3 text-xs">
                      {usage.quotaExceeded
                        ? "Upgrade to Pro to keep analyzing documents today."
                        : "Your free allowance resets each calendar month."}
                    </p>
                    <Link
                      className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-deep"
                      href="/pricing"
                    >
                      {usage.quotaExceeded
                        ? "Get PostParse Pro"
                        : "Explore Pro · $4.99/mo"}{" "}
                      <ArrowRight size={15} />
                    </Link>
                  </>
                )}
              </section>
            </FadeIn>
            <p className="px-2 text-sm leading-relaxed text-muted-foreground">
              You stay in control. Always check the original document before
              paying or responding.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
