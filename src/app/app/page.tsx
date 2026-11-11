"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, FileText, Plus, ScanLine } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { analyzeClient, type Analysis } from "@/lib/postparse/analyze-client";
export default function Dashboard() {
  const [data, setData] = useState<{
    items: Analysis[];
    count: number;
    limit: number;
  } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([analyzeClient.history(), analyzeClient.usage()])
      .then(([items, usage]) => {
        if (active) setData({ items, ...usage });
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);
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
        <div className="mb-8 rounded-xl border border-primary/20 bg-primary/5 px-5 py-3 text-sm text-primary-deep">
          Demo mode · Results are fictional. No documents leave your device.
          Demo history resets when you reload.
        </div>
        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
          <section className="panel">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Your recent analyses</h2>
              <FileText size={20} className="text-muted-foreground" />
            </div>
            {error ? (
              <p role="alert" className="py-12">
                We could not load your dashboard. Please reload to try again.
              </p>
            ) : !data ? (
              <p role="status" className="py-12 muted">
                Loading your dashboard…
              </p>
            ) : data.items.length ? (
              <ul className="mt-6 divide-y">
                {data.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      className="flex items-center justify-between gap-4 py-5"
                      href={`/app/analysis/${item.id}`}
                    >
                      <div>
                        <p className="font-medium">Sample HOA letter</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          11/10/2026 · Sample analysis
                        </p>
                      </div>
                      <ArrowRight size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-14 text-center">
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
              </div>
            )}
          </section>
          <aside className="space-y-6">
            <section className="panel">
              <p className="eyebrow">Free plan</p>
              <h2 className="text-xl font-semibold">
                Room for a little clarity
              </h2>
              <p className="mt-5 text-sm">
                {data
                  ? `${data.count} of ${data.limit} free analyses this month`
                  : "Loading your usage…"}
              </p>
              <Progress
                aria-label="Monthly analysis usage"
                className="mt-3"
                value={data ? (data.count / data.limit) * 100 : 0}
              />
              <p className="muted mt-3 text-xs">
                Your free allowance resets each calendar month.
              </p>
              <Link
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-deep"
                href="/pricing"
              >
                Explore Pro · $4.99/mo <ArrowRight size={15} />
              </Link>
            </section>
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
