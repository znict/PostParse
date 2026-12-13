import 'package:flutter/material.dart';

import '../../../core/app_controller.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../core/widgets/app_scale_in.dart';
import '../../../core/widgets/app_stagger.dart';
import '../../../shared/widgets/page_content.dart';

/// Informational screen shown when the monthly free allowance is used up.
/// The mobile app has no purchases (AGENTS.md §7), so this screen explains the
/// limit and the reset date only — no upgrade or checkout entry points.
class UsageLimitScreen extends StatelessWidget {
  const UsageLimitScreen({super.key, required this.controller});

  final AppController controller;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) {
        final usage = controller.usage;
        final usedLine = usage == null
            ? 'You have used all of this month’s free analyses.'
            : 'You’ve used ${usage.count.clamp(0, usage.limit)} of ${usage.limit} free analyses this month.';

        return Scaffold(
          appBar: AppBar(
            leading: const BackButton(),
            title: const Text('Monthly limit reached'),
          ),
          body: SafeArea(
            child: PageContent(
              children: [
                const SizedBox(height: 12),
                AppScaleIn(
                  child: AppStagger(
                    children: [
                      const Icon(
                        Icons.hourglass_empty,
                        size: 48,
                        color: brandTeal,
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'Monthly limit reached',
                        style: theme.textTheme.headlineSmall,
                      ),
                      const SizedBox(height: 12),
                      Text(usedLine),
                      const SizedBox(height: 12),
                      Text('Your free allowance resets on ${_resetDate()}.'),
                      const SizedBox(height: 20),
                      const InfoPanel(
                        title: 'About the free plan',
                        body:
                            'Every account includes 3 analyses per calendar month. The count resets on the first day of the next month, and nothing is charged.',
                        icon: Icons.event_repeat_outlined,
                      ),
                      const SizedBox(height: 20),
                      const Text(
                        'PostParse is not legal, medical, or tax advice.',
                        textAlign: TextAlign.center,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  String _resetDate() {
    final period = controller.usage?.period;
    final match = period == null
        ? null
        : RegExp(r'^(\d{4})-(\d{2})$').firstMatch(period);
    final base = match == null
        ? DateTime.now()
        : DateTime(int.parse(match.group(1)!), int.parse(match.group(2)!));
    final next = DateTime(base.year, base.month + 1, 1);
    final month = next.month.toString().padLeft(2, '0');
    final day = next.day.toString().padLeft(2, '0');
    return '$month/$day/${next.year}';
  }
}
