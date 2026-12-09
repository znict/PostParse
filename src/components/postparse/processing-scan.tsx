"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Check, FileText } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  MOTION_DURATION_BASE,
  MOTION_EASE_OUT_EXPO,
  MOTION_STAGGER_STEP,
} from "@/components/motion/tokens";
import type { Stage } from "@/lib/postparse/contracts";

const STEPS = [
  "Reading document",
  "Extracting key fields",
  "Checking deadlines",
] as const;

const STAGE_LABELS: Record<Stage, string> = {
  uploading: "Uploading your document",
  reading: "Reading document",
  decoding: "Extracting key fields",
  done: "Done",
};

const STAGE_ORDER: Stage[] = ["uploading", "reading", "decoding", "done"];

function activeStepIndex(stage: Stage) {
  if (stage === "reading") return 0;
  if (stage === "decoding") return 1;
  if (stage === "done") return 2;
  return -1;
}

// Signature moment #1 (AGENTS.md §11): the scan line plus the three status
// rows checking off. Cancel stays reachable the whole time.
export function ProcessingScan({
  preview,
  stage,
  onCancel,
}: {
  preview: string | null;
  stage: Stage;
  onCancel: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const activeIndex = activeStepIndex(stage);
  const progress =
    ((STAGE_ORDER.indexOf(stage) + 1) / STAGE_ORDER.length) * 100;

  return (
    <div className="mt-2" role="status" aria-live="polite">
      <div className="grid gap-6 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-start">
        <div className="relative mx-auto aspect-[3/4] w-full max-w-60 overflow-hidden rounded-xl bg-muted">
          {preview ? (
            <Image
              src={preview}
              alt="Your document while PostParse analyzes it"
              fill
              unoptimized
              className="object-contain"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <FileText
                aria-hidden="true"
                size={44}
                className="text-primary-deep"
              />
            </div>
          )}
          <div aria-hidden="true" className="scan-line motion-reduce:hidden" />
        </div>

        <div>
          <p className="text-sm font-semibold">{STAGE_LABELS[stage]}</p>
          <p className="muted mt-1 text-xs">
            This usually takes a few seconds.
          </p>
          {stage === "uploading" ? (
            <div
              aria-hidden="true"
              className="relative mt-4 h-1 overflow-hidden rounded-full bg-muted motion-reduce:hidden"
            >
              <div className="progress-sweep h-full w-1/3 rounded-full bg-primary/60" />
            </div>
          ) : null}
          <Progress
            className="mt-4"
            value={progress}
            aria-label={`Analysis progress: ${STAGE_LABELS[stage]}`}
          />
          <ol className="mt-5 space-y-3">
            {STEPS.map((label, index) => {
              const complete = stage === "done" || index < activeIndex;
              const active = stage !== "done" && index === activeIndex;
              return (
                <motion.li
                  key={label}
                  className="flex items-center gap-3 text-sm"
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{
                    opacity: complete || active ? 1 : 0.5,
                    y: 0,
                  }}
                  transition={{
                    duration: MOTION_DURATION_BASE,
                    ease: MOTION_EASE_OUT_EXPO,
                    delay: reduceMotion ? 0 : index * MOTION_STAGGER_STEP,
                  }}
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${
                      complete
                        ? "border-primary-deep bg-primary-deep text-white"
                        : active
                          ? "border-primary-deep"
                          : "border-border"
                    }`}
                  >
                    {complete ? (
                      <Check aria-hidden="true" size={13} />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full bg-primary-deep ${
                          active ? "" : "opacity-0"
                        }`}
                      />
                    )}
                  </span>
                  <span
                    className={
                      complete
                        ? "text-foreground"
                        : active
                          ? "font-medium text-primary-deep"
                          : "text-muted-foreground"
                    }
                  >
                    {label}
                  </span>
                </motion.li>
              );
            })}
          </ol>
          <button className="button-secondary mt-6 w-full" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
