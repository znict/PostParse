import 'package:flutter/material.dart';

import '../../core/theme/app_motion.dart';

/// Counts from zero to [cents] once on mount, in tabular figures so the width
/// never jitters. Renders the final value instantly under reduced motion
/// (AGENTS.md §11).
class AmountCountUp extends StatelessWidget {
  const AmountCountUp({super.key, required this.cents, this.style});

  final int cents;
  final TextStyle? style;

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.of(context).disableAnimations) return _text(context, cents);
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: cents.toDouble()),
      duration: AppMotion.reveal,
      curve: AppMotion.standard,
      builder: (context, value, _) => _text(context, value.round()),
    );
  }

  Widget _text(BuildContext context, int value) => Text(
    _formatCents(value),
    style: (style ?? Theme.of(context).textTheme.headlineSmall)?.copyWith(
      fontFeatures: const [FontFeature.tabularFigures()],
    ),
  );

  static String _formatCents(int cents) {
    final dollars = cents ~/ 100;
    final remainder = (cents % 100).toString().padLeft(2, '0');
    return '\$$dollars.$remainder';
  }
}
