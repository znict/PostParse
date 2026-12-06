import 'package:flutter/material.dart';

import '../../../core/api/models.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../shared/widgets/page_content.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({
    super.key,
    required this.controller,
    required this.themeMode,
    required this.onThemeChanged,
    required this.onViewPlans,
  });

  final AppController controller;
  final ThemeMode themeMode;
  final ValueChanged<ThemeMode> onThemeChanged;
  final VoidCallback onViewPlans;

  Future<void> _confirmSignOut(BuildContext context) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Sign out?'),
        content: const Text(
          'Your saved analyses stay on your account. You can sign in again with the same Google account.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Stay signed in'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Sign out'),
          ),
        ],
      ),
    );
    if (confirmed == true) await controller.signOut();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final user = controller.session.user;
    final usage = controller.usage;

    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) => PageContent(
        children: [
          Text('Settings', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 8),
          const Text('Your account, appearance, and plan.'),
          const SizedBox(height: 24),
          _SettingsSection(
            title: 'Account',
            icon: Icons.person_outline,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  user?.name?.isNotEmpty == true
                      ? user!.name!
                      : 'PostParse member',
                  style: theme.textTheme.titleMedium,
                ),
                const SizedBox(height: 4),
                Text(user?.email ?? 'Signed in'),
                const SizedBox(height: 12),
                Text(
                  usage == null
                      ? 'Usage is loading.'
                      : usage.unlimited
                      ? 'Pro plan: unlimited analyses.'
                      : 'Free plan: ${usage.count} of ${usage.limit} analyses used this month.',
                ),
                const SizedBox(height: 16),
                OutlinedButton(
                  key: const Key('settings-sign-out'),
                  onPressed: () => _confirmSignOut(context),
                  child: const Text('Sign out'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          _SettingsSection(
            title: 'Appearance',
            icon: Icons.contrast,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                InputDecorator(
                  decoration: const InputDecoration(
                    labelText: 'Theme',
                    border: OutlineInputBorder(),
                  ),
                  child: DropdownButtonHideUnderline(
                    child: DropdownButton<ThemeMode>(
                      value: themeMode,
                      isExpanded: true,
                      isDense: true,
                      items: const [
                        DropdownMenuItem(
                          value: ThemeMode.system,
                          child: Text('System'),
                        ),
                        DropdownMenuItem(
                          value: ThemeMode.light,
                          child: Text('Light'),
                        ),
                        DropdownMenuItem(
                          value: ThemeMode.dark,
                          child: Text('Dark'),
                        ),
                      ],
                      onChanged: (value) {
                        if (value != null) onThemeChanged(value);
                      },
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Your appearance preference lasts only for this session. System follows your device theme.',
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          _SettingsSection(
            title: 'Plan',
            icon: Icons.workspace_premium_outlined,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  usage?.plan == SubscriptionPlan.pro
                      ? 'You are on PostParse Pro.'
                      : 'You are on the free plan.',
                ),
                if (usage?.plan != SubscriptionPlan.pro) ...[
                  const SizedBox(height: 16),
                  OutlinedButton(
                    onPressed: onViewPlans,
                    child: const Text('View plans'),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          const _SettingsSection(
            title: 'Reminders',
            icon: Icons.notifications_none,
            child: Text(
              'Deadline reminders are not enabled in this version. You will still see deadlines inside each decode.',
            ),
          ),
          const SizedBox(height: 16),
          const _SettingsSection(
            title: 'Privacy',
            icon: Icons.privacy_tip_outlined,
            child: Text(
              'Photos and PDFs are sent to the PostParse API for analysis and stored in private storage. Originals open only through your signed-in account. PostParse does not store payment card details; mobile purchases are handled by the app store.',
            ),
          ),
          const SizedBox(height: 16),
          const _SettingsSection(
            title: 'About PostParse',
            icon: Icons.info_outline,
            child: Text(
              'Snap any bill. Decode it in seconds.\n\nPostParse is not legal, medical, or tax advice.',
            ),
          ),
        ],
      ),
    );
  }
}

class _SettingsSection extends StatelessWidget {
  const _SettingsSection({
    required this.title,
    required this.icon,
    required this.child,
  });

  final String title;
  final IconData icon;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Card(
      margin: EdgeInsets.zero,
      color: theme.colorScheme.surface,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Icon(icon, color: brandTeal),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(title, style: theme.textTheme.titleMedium),
                ),
              ],
            ),
            const SizedBox(height: 20),
            child,
          ],
        ),
      ),
    );
  }
}
