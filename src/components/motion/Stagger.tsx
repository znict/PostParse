"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import type { Variants } from "motion/react";
import {
  MOTION_DURATION_BASE,
  MOTION_EASE_OUT_EXPO,
  MOTION_STAGGER_STEP,
} from "./tokens";

type StaggerProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  inView?: boolean;
};

export function Stagger({
  children,
  className,
  delay = 0,
  inView = false,
}: StaggerProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const variants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: MOTION_STAGGER_STEP,
        delayChildren: delay,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      animate={inView ? undefined : "visible"}
      whileInView={inView ? "visible" : undefined}
      viewport={inView ? { once: true, margin: "0px 0px -10% 0px" } : undefined}
    >
      {children}
    </motion.div>
  );
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION_BASE, ease: MOTION_EASE_OUT_EXPO },
  },
};

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
};

export function StaggerItem({ children, className }: StaggerItemProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} variants={itemVariants}>
      {children}
    </motion.div>
  );
}
