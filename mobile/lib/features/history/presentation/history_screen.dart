import 'package:flutter/material.dart';

import '../../../core/api/models.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../shared/widgets/page_content.dart';
import '../../results/presentation/analysis_results_screen.dart';

class HistoryScreen extends StatelessWidget {
  const HistoryScreen({
    super.key,
    required this.controller,
    required this.onCapture,
  });

  final AppController controller;
  final VoidCallback onCapture;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) {
        final items = controller.history;
        return RefreshIndicator(
          onRefresh: controller.refreshHistory,
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            children: [
              Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 680),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text('History', style: theme.textTheme.headlineMedium),
                      const SizedBox(height: 8),
                      const Text('Your decoded letters, newest first.'),
                      if (controller.historyFromCache) ...[
                        const SizedBox(height: 16),
                        const InfoPanel(
                          title: 'Showing saved history',
                          body: 'You are offline. This list is the last copy saved on this device.',
                          icon: Icons.cloud_off_outlined,
                        ),
                      ] else if (controller.dashboardError != null &&
                          items.isNotEmpty) ...[
                        const SizedBox(height: 16),
                        InfoPanel(
                          title: 'Could not refresh',
                          body: controller.dashboardError!,
                          icon: Icons.error_outline,
                        ),
                      ],
                      const SizedBox(height: 20),
                      if (controller.historyLoading && items.isEmpty)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 40),
                          child: Center(child: CircularProgressIndicator()),
                        )
                      else if (items.isEmpty)
                        Card(
                          margin: EdgeInsets.zero,
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Column(
                              children: [
                                DecoratedBox(
                                  decoration: BoxDecoration(
                                    color: theme
                                        .colorScheme
                                        .surfaceContainerHighest,
                                    shape: BoxShape.circle,
                                  ),
                                  child: const Padding(
                                    padding: EdgeInsets.all(24),
                                    child: Icon(
                                      Icons.markunread_mailbox_outlined,
                                      size: 48,
                                      color: brandTeal,
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 24),
                                Text(
                                  'A little clarity starts here',
                                  style: theme.textTheme.titleLarge,
                                  textAlign: TextAlign.center,
                                ),
                                const SizedBox(height: 12),
                                const Text(
                                  'No decoded documents yet. Capture a bill or letter to see it here.',
                                  textAlign: TextAlign.center,
                                ),
                                const SizedBox(height: 20),
                                FilledButton.icon(
                                  onPressed: onCapture,
                                  icon: const Icon(Icons.add_a_photo_outlined),
                                  label: const Text('Capture a document'),
                                ),
                              ],
                            ),
                          ),
                        )
                      else ...[
                        for (final analysis in items) ...[
                          _HistoryTile(
                            analysis: analysis,
                            onTap: () => Navigator.push<void>(
                              context,
                              MaterialPageRoute(
                                builder: (_) => AnalysisResultsScreen(
                                  controller: controller,
                                  analysis: analysis,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),
                        ],
                        if (controller.hasMoreHistory)
                          OutlinedButton(
                            onPressed: controller.historyLoading
                                ? null
                                : controller.loadMoreHistory,
                            child: controller.historyLoading
                                ? const SizedBox(
                                    width: 18,
                                    height: 18,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                    ),
                                  )
                                : const Text('Load older decodes'),
                          ),
                      ],
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _HistoryTile extends StatelessWidget {
  const _HistoryTile({required this.analysis, required this.onTap});

  final Analysis analysis;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final firstDeadline = analysis.deadlines.isEmpty
        ? null
        : analysis.deadlines.first;

    return Card(
      margin: EdgeInsets.zero,
      clipBehavior: Clip.antiAlias,
      color: theme.colorScheme.surface,
      child: ListTile(
        key: Key('history-item-${analysis.id}'),
        contentPadding: const EdgeInsets.all(20),
        leading: const Icon(Icons.description_outlined, color: brandTeal),
        title: Text(analysis.summary.title),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 8),
          child: Text(
            [
              _documentLabel(analysis.documentType),
              _formatDate(analysis.createdAt),
              if (firstDeadline?.daysLeft != null)
                _daysLeft(firstDeadline!.daysLeft!),
            ].join(' · '),
          ),
        ),
        trailing: const Icon(Icons.chevron_right),
        onTap: onTap,
      ),
    );
  }
}

String _documentLabel(DocumentType type) => switch (type) {
  DocumentType.medicalBill => 'Medical bill',
  DocumentType.parkingTicket => 'Parking ticket',
  DocumentType.taxNotice => 'Tax notice',
  DocumentType.hoaLetter => 'HOA letter',
  DocumentType.unknown => 'Document',
};

String _formatDate(String value) {
  final parsed = DateTime.tryParse(value);
  if (parsed == null) return value;
  final month = parsed.month.toString().padLeft(2, '0');
  final day = parsed.day.toString().padLeft(2, '0');
  return '$month/$day/${parsed.year}';
}

String _daysLeft(int days) {
  if (days < 0) return 'deadline passed';
  if (days == 0) return 'due today';
  return days == 1 ? '1 day left' : '$days days left';
}
