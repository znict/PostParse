"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { MOTION_DURATION_BASE, MOTION_EASE_OUT_EXPO } from "./tokens";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  inView?: boolean;
};

export function FadeIn({
  children,
  className,
  delay = 0,
  inView = false,
}: FadeInProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={inView ? undefined : { opacity: 1, y: 0 }}
      whileInView={inView ? { opacity: 1, y: 0 } : undefined}
      viewport={inView ? { once: true, margin: "0px 0px -10% 0px" } : undefined}
      transition={{
        duration: MOTION_DURATION_BASE,
        ease: MOTION_EASE_OUT_EXPO,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
