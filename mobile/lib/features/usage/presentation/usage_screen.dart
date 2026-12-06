import 'package:flutter/material.dart';

import '../../../core/api/models.dart';
import '../../../core/app_controller.dart';
import '../../../shared/widgets/page_content.dart';

class UsageScreen extends StatelessWidget {
  const UsageScreen({super.key, required this.controller, this.onViewPlans});

  final AppController controller;
  final VoidCallback? onViewPlans;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: controller,
    builder: (context, _) {
      final usage = controller.usage;
      final theme = Theme.of(context);

      return Scaffold(
        appBar: AppBar(title: const Text('Usage')),
        body: SafeArea(
          child: PageContent(
            children: [
              if (usage == null)
                const InfoPanel(
                  title: 'Usage unavailable',
                  body: 'We could not load your monthly usage yet. Pull the latest below.',
                  icon: Icons.data_usage_outlined,
                )
              else ...[
                Text(
                  usage.unlimited ? 'Pro plan' : 'Free plan',
                  style: theme.textTheme.headlineSmall,
                ),
                const SizedBox(height: 8),
                Text('Billing period ${usage.period}'),
                const SizedBox(height: 20),
                if (usage.unlimited)
                  const InfoPanel(
                    title: 'Unlimited analyses',
                    body: 'Your Pro plan covers every analysis. Manage or cancel your subscription in your app store account.',
                    icon: Icons.auto_awesome_outlined,
                  )
                else ...[
                  Text(
                    '${usage.count} of ${usage.limit} free analyses used',
                    style: theme.textTheme.titleMedium,
                  ),
                  const SizedBox(height: 12),
                  LinearProgressIndicator(
                    value: (usage.count / usage.limit).clamp(0, 1),
                    minHeight: 8,
                  ),
                  const SizedBox(height: 16),
                  Text(
                    usage.quotaExceeded
                        ? 'You have used all of this month’s free analyses.'
                        : '${usage.limit - usage.count} free analyses left this month.',
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'The free allowance renews on the first day of each calendar month. Client counts are a convenience; the server enforces the limit.',
                  ),
                ],
              ],
              const SizedBox(height: 20),
              OutlinedButton.icon(
                onPressed: controller.usageLoading
                    ? null
                    : controller.refreshUsage,
                icon: const Icon(Icons.refresh),
                label: const Text('Refresh usage'),
              ),
              if (onViewPlans != null &&
                  usage?.plan != SubscriptionPlan.pro) ...[
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: onViewPlans,
                  child: const Text('See Pro'),
                ),
              ],
            ],
          ),
        ),
      );
    },
  );
}
