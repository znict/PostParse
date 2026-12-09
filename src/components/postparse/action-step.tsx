"use client";

import { ChevronDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  MOTION_DURATION_FAST,
  MOTION_EASE_OUT_EXPO,
  MOTION_STAGGER_STEP,
} from "@/components/motion/tokens";

type ActionStepProps = {
  index: number;
  step: string;
  howTo: string;
  urgency: string;
};

// Expanded by default so scanning still works; the chevron collapses the
// detail with a measured-height animation (AGENTS.md §11).
export function ActionStep({ index, step, howTo, urgency }: ActionStepProps) {
  const [open, setOpen] = useState(true);
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      className="group flex gap-4"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MOTION_DURATION_FAST,
        ease: MOTION_EASE_OUT_EXPO,
        delay: reduceMotion ? 0 : index * MOTION_STAGGER_STEP,
      }}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary-deep">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold">{step}</h3>
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? "Collapse this step" : "Expand this step"}
            className="-my-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            onClick={() => setOpen((value) => !value)}
          >
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform motion-safe:group-hover:translate-x-1 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
        <motion.div
          className="overflow-hidden"
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: MOTION_DURATION_FAST, ease: MOTION_EASE_OUT_EXPO }
          }
          aria-hidden={!open}
        >
          <p className="muted mt-2">{howTo}</p>
          <span className="mt-2 inline-block text-xs font-semibold tracking-wider text-primary-deep uppercase">
            {urgency}
          </span>
        </motion.div>
      </div>
    </motion.li>
  );
}
