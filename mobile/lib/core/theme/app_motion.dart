import 'package:flutter/animation.dart';

/// Shared motion tokens for every mobile screen (AGENTS.md §11).
///
/// Screens never hardcode durations or curves — reference these constants only.
abstract final class AppMotion {
  static const Duration fast = Duration(milliseconds: 150);
  static const Duration base = Duration(milliseconds: 250);
  static const Duration slow = Duration(milliseconds: 400);
  static const Duration reveal = Duration(milliseconds: 600);

  /// Delay between staggered children.
  static const Duration staggerStep = Duration(milliseconds: 60);

  /// One top-to-bottom pass of the processing scan line.
  static const Duration scanCycle = Duration(milliseconds: 1800);

  /// One pass of the skeleton shimmer sweep.
  static const Duration shimmerCycle = Duration(milliseconds: 1400);

  /// Standard curve for small UI transitions (expand/collapse, cross-fades).
  static const Curve standard = Curves.easeOutCubic;

  /// Entrance curve — ease-out-expo, mirrors the web tokens.
  static const Curve entrance = Cubic(0.16, 1, 0.3, 1);

  /// Gentle spring for interactive elements. Damping ratio ≈ 0.79 at stiffness 250.
  static const SpringDescription spring = SpringDescription(
    mass: 1,
    stiffness: 250,
    damping: 25,
  );
}
