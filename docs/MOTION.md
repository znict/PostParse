# Motion & Visual Language

Canonical guide for every UI change, web and mobile. Mirrors AGENTS.md §11.

Feel: calm fintech (Linear / Wise). PostParse is a trust product — motion informs,
never decorates. The "wow" lives in two signature moments (the processing scan and the
results reveal); everything else stays quiet.

## Tokens

Never hardcode durations or curves in screens. Web tokens are CSS vars in
`src/app/globals.css` (`@theme`) with Motion-compatible constants in
`src/components/motion/tokens.ts`; mobile tokens live in
`lib/core/theme/app_motion.dart`.

| Token | Value | Use |
| --- | --- | --- |
| `--duration-fast` | 150 ms | exits, hover/tap feedback |
| `--duration-base` | 250 ms | standard entrances, dialog in/out |
| `--duration-slow` | 400 ms | large surface transitions |
| `--duration-reveal` | 600 ms | results reveal, amount count-up |
| `--stagger-step` | 60 ms | delay between staggered children |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | entrances |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | CSS fallback for interactive elements |
| `MOTION_SPRING` | spring, stiffness 250, damping 25 (ratio ~0.8) | interactive elements in Motion |
| `--shadow-card` / `--shadow-raised` / `--shadow-modal` | soft, low-opacity, large blur | depth scale |

The kit's signature moments add their own named tokens when needed (e.g. a scan-line
cycle duration) — name it once in `@theme`, never inline it in a screen.

### Mobile tokens (`lib/core/theme/app_motion.dart`)

| Constant | Value | Use |
| --- | --- | --- |
| `AppMotion.fast` / `base` / `slow` / `reveal` | 150 / 250 / 400 / 600 ms | same roles as the web duration vars |
| `AppMotion.staggerStep` | 60 ms | delay between staggered children |
| `AppMotion.scanCycle` | 1800 ms | one processing scan-line pass |
| `AppMotion.shimmerCycle` | 1400 ms | one skeleton shimmer sweep |
| `AppMotion.standard` | `Curves.easeOutCubic` | small UI transitions (expand/collapse, cross-fades) |
| `AppMotion.entrance` | ease-out-expo `cubic-bezier(0.16, 1, 0.3, 1)` | entrances — mirrors the web |
| `AppMotion.spring` | `SpringDescription` mass 1, stiffness 250, damping 25 (ratio ≈ 0.79) | interactive elements |

Shape and depth tokens live in `lib/core/theme/app_surfaces.dart`: `AppShape.card` 16,
`AppShape.sheet` 24 (top corners only), `AppShape.button` 12, `AppShape.input` 12;
`AppElevation.card` / `raised` / `modal` provide the soft BoxShadow sets per brightness.
Deadline colors come from the `AppSemanticTheme` extension in
`lib/core/theme/app_semantic.dart` (`success` / `warning` / `danger` plus container
variants); read it from Theme data, never inline hex.

## Primitives (web)

- `FadeIn` — opacity + 8 px rise on mount, or `whileInView` with `inView`.
- `Stagger` + `StaggerItem` — children enter 60 ms apart.
- `PageTransition` — route content wrapper: fade + 12 px rise, 250 ms.

## Primitives (mobile)

- `AppFadeIn` — opacity + 8 px rise on first build, optional `delay`.
- `AppScaleIn` — opacity + 0.96 → 1.0 scale settle, optional `delay`.
- `AppStagger` (Column) + `AppStaggerItem` (custom layouts) — 60 ms step.
- `AppSkeleton` + `SkeletonList` — shimmer placeholders shaped like cards/rows.
- `PressableScale` — 0.97 scale while pressed, spring back on release; wraps buttons
  via a raw pointer listener, or becomes the tappable when given `onTap`.
- `AmountCountUp` — one-time count-up to the stated amount in tabular figures.
- `ProcessingScanVisual` + `ScanLine` — thumbnail with a single sweeping scan line
  (1.8 s cycle); the sweep only runs while `scanning` is true.
- Route transitions: `FadeThroughPageTransitionsBuilder` in
  `lib/core/theme/app_transitions.dart` (120 ms fade out, 220 ms fade + 3% slide in),
  registered in `postParseTheme` for Android/desktop; iOS/macOS keep the Cupertino
  builder so the edge-swipe back gesture survives.

All primitives call `useReducedMotion()` (web) or check
`MediaQuery.disableAnimations` (mobile) and render the final state instantly when
true. Haptics go only through `lib/core/utils/haptics.dart` (`Haptics.enabled` is the
global kill switch).

## Rules

1. **One library per platform:** web `motion` (import from `motion/react`) plus
   tw-animate-css for shadcn components — never hand-roll shadcn animations. Mobile
   `flutter_animate`. No other animation dependency without owner approval.
2. **Animate `transform` / `opacity` only.** Measured height is allowed for
   expand/collapse. Never `top` / `left` / `width`.
3. **Zero layout shift.** Reserve space for animated elements; entrance animations
   never delay interactivity; touch targets stay ≥ 44 × 44.
4. **Reduced motion is mandatory.** Web: `useReducedMotion()` per component plus the
   global `@media (prefers-reduced-motion: reduce)` safety net in `globals.css`.
   Mobile: `MediaQuery.disableAnimations`. Reduced-motion users always see final
   states instantly, with nothing missing.
5. **Never loop animations on content the user must read.** Attention pulses: max 2,
   then stop. Deadline urgency is color-coded (overdue = danger rail, due ≤ 7 days =
   warning), never flashing.
6. **`/privacy` and `/terms` carry zero animation** — readable and printable.
7. **Skeletons, never spinners,** for lists and initial loads.
8. **Haptics (mobile)** only through `lib/core/utils/haptics.dart`: selectionClick on
   toggles, lightImpact on confirmations, mediumImpact on success moments.
9. **Every new screen** uses these tokens and primitives.
10. **After visual changes that add static assets,** bump the PWA service worker cache
    name (`postparse-v1` → `postparse-v2`, …) and delete old caches on activate.

## Signature moments

1. **Processing scan** — the document thumbnail with a single scan line sweeping
   top→bottom while analysis is pending; status steps check off with stagger
   (three steps on web, four in the mobile analysis loop).
2. **Results reveal** — section-by-section entrance (summary → key fields → deadlines
   → suggested actions) at the 60 ms stagger step; amounts count up once, skipped
   under reduced motion.

Everything else (buttons, lists, dialogs, empty states) uses the base tokens quietly.
