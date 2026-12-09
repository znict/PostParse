// Motion tokens shared by every animation primitive (AGENTS.md §11).
// The CSS counterparts live in `@theme` in app/globals.css.

// Motion transitions take seconds.
export const MOTION_DURATION_FAST = 0.15;
export const MOTION_DURATION_BASE = 0.25;
export const MOTION_DURATION_SLOW = 0.4;
export const MOTION_DURATION_REVEAL = 0.6;

export const MOTION_STAGGER_STEP = 0.06;

export const MOTION_EASE_OUT_EXPO: [number, number, number, number] = [
  0.16, 1, 0.3, 1,
];

// Gentle spring: damping ratio ~0.8 at stiffness 250 (damping = 2 * 0.8 * sqrt(250)).
export const MOTION_SPRING = {
  type: "spring" as const,
  stiffness: 250,
  damping: 25,
  mass: 1,
};
