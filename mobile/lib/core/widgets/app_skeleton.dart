import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../theme/app_motion.dart';
import '../theme/app_surfaces.dart';

/// Shimmering placeholder block for loading states (AGENTS.md §11: skeletons,
/// never spinners, for lists). Static under reduced motion.
class AppSkeleton extends StatelessWidget {
  const AppSkeleton({
    super.key,
    this.width,
    this.height = 14,
    this.borderRadius = const BorderRadius.all(Radius.circular(8)),
  });

  final double? width;
  final double height;
  final BorderRadiusGeometry borderRadius;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final base = scheme.surfaceContainerHighest;
    final highlight = Color.alphaBlend(
      scheme.onSurface.withValues(alpha: 0.06),
      base,
    );
    final block = DecoratedBox(
      decoration: BoxDecoration(color: base, borderRadius: borderRadius),
      child: SizedBox(width: width, height: height),
    );
    if (MediaQuery.of(context).disableAnimations) return block;
    return block
        .animate(onPlay: (controller) => controller.repeat())
        .shimmer(
          duration: AppMotion.shimmerCycle,
          colors: [base, highlight, base],
        );
  }
}

/// A column of card-shaped skeleton rows matching the history list layout.
class SkeletonList extends StatelessWidget {
  const SkeletonList({super.key, this.count = 3});

  final int count;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Column(
      children: [
        for (var index = 0; index < count; index++)
          Padding(
            padding: EdgeInsets.only(bottom: index == count - 1 ? 0 : 12),
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: scheme.surface,
                borderRadius: BorderRadius.circular(AppShape.card),
                border: Border.all(color: scheme.outlineVariant),
              ),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    const AppSkeleton(
                      width: 24,
                      height: 24,
                      borderRadius: BorderRadius.all(Radius.circular(6)),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: const [
                          FractionallySizedBox(
                            widthFactor: 0.55,
                            child: AppSkeleton(),
                          ),
                          SizedBox(height: 10),
                          FractionallySizedBox(
                            widthFactor: 0.35,
                            child: AppSkeleton(height: 12),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 16),
                    const AppSkeleton(
                      width: 20,
                      height: 20,
                      borderRadius: BorderRadius.all(Radius.circular(6)),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}
