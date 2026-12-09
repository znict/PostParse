import 'package:flutter/material.dart';

import '../theme/app_motion.dart';
import 'app_fade_in.dart';

/// Reveals [children] top to bottom, one [step] apart (AGENTS.md §11).
class AppStagger extends StatelessWidget {
  const AppStagger({
    super.key,
    required this.children,
    this.step = AppMotion.staggerStep,
    this.crossAxisAlignment = CrossAxisAlignment.stretch,
    this.mainAxisSize = MainAxisSize.min,
  });

  final List<Widget> children;
  final Duration step;
  final CrossAxisAlignment crossAxisAlignment;
  final MainAxisSize mainAxisSize;

  @override
  Widget build(BuildContext context) => Column(
    mainAxisSize: mainAxisSize,
    crossAxisAlignment: crossAxisAlignment,
    children: [
      for (final (index, child) in children.indexed)
        AppFadeIn(delay: step * index, child: child),
    ],
  );
}

/// Standalone staggered entrance for custom layouts (lists, grids, rows).
class AppStaggerItem extends StatelessWidget {
  const AppStaggerItem({
    super.key,
    required this.index,
    required this.child,
    this.step = AppMotion.staggerStep,
  });

  final int index;
  final Widget child;
  final Duration step;

  @override
  Widget build(BuildContext context) =>
      AppFadeIn(delay: step * index, child: child);
}
