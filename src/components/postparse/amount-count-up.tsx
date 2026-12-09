"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import {
  MOTION_DURATION_REVEAL,
  MOTION_EASE_OUT_EXPO,
} from "@/components/motion/tokens";
import { formatCents } from "@/lib/postparse/display";

// One-time count-up on mount. Writes text directly instead of re-rendering on
// every frame, and tabular-nums keeps the width stable while it runs.
export function AmountCountUp({
  cents,
  className,
}: {
  cents: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const node = useRef<HTMLSpanElement>(null);
  const final = formatCents(cents) ?? "";

  useEffect(() => {
    const element = node.current;
    if (!element) return;
    if (reduceMotion) {
      element.textContent = final;
      return;
    }
    const controls = animate(0, cents, {
      duration: MOTION_DURATION_REVEAL,
      ease: MOTION_EASE_OUT_EXPO,
      onUpdate: (value) => {
        element.textContent = formatCents(Math.round(value)) ?? "";
      },
    });
    return () => controls.stop();
  }, [cents, final, reduceMotion]);

  return (
    <span ref={node} className={`tabular-nums ${className ?? ""}`.trim()}>
      {formatCents(reduceMotion ? cents : 0)}
    </span>
  );
}
