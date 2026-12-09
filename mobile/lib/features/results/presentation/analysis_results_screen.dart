import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/api/api_client.dart';
import '../../../core/api/models.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/app_motion.dart';
import '../../../core/theme/app_semantic.dart';
import '../../../core/widgets/app_stagger.dart';
import '../../../shared/widgets/amount_count_up.dart';
import '../../../shared/widgets/page_content.dart';

class AnalysisResultsScreen extends StatefulWidget {
  const AnalysisResultsScreen({
    super.key,
    required this.controller,
    required this.analysis,
  });

  final AppController controller;
  final Analysis analysis;

  @override
  State<AnalysisResultsScreen> createState() => _AnalysisResultsScreenState();
}

class _AnalysisResultsScreenState extends State<AnalysisResultsScreen> {
  int _section = 0;
  static const _sections = [
    'Summary',
    'Deadlines',
    'Actions',
    'Suggested replies',
  ];

  @override
  Widget build(BuildContext context) {
    final analysis = widget.analysis;
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('Your decode')),
      body: SafeArea(
        child: RepaintBoundary(
          child: PageContent(
            children: [
              AppStagger(
                children: [
                  Text(
                    _documentLabel(analysis.documentType).toUpperCase(),
                    style: theme.textTheme.labelLarge?.copyWith(
                      color: theme.colorScheme.primary,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    analysis.summary.title,
                    style: theme.textTheme.headlineSmall,
                  ),
                  const SizedBox(height: 8),
                  Text('Decoded ${_formatDate(analysis.createdAt)}'),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () => Navigator.push<void>(
                      context,
                      MaterialPageRoute(
                        builder: (_) => _OriginalDocumentScreen(
                          controller: widget.controller,
                          documentId: analysis.documentId,
                        ),
                      ),
                    ),
                    icon: const Icon(Icons.description_outlined),
                    label: const Text('Read the original'),
                  ),
                  const SizedBox(height: 16),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (var i = 0; i < _sections.length; i++)
                        ChoiceChip(
                          label: Text(_sections[i]),
                          selected: _section == i,
                          onSelected: (_) => setState(() => _section = i),
                        ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 20),
              AppStagger(
                key: ValueKey('analysis-section-$_section'),
                children: _content(context),
              ),
              const SizedBox(height: 24),
              const Text(
                'Check your original letter before taking action. PostParse is not legal, medical, or tax advice.',
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _content(BuildContext context) {
    final analysis = widget.analysis;
    return switch (_section) {
      0 => _summary(analysis.summary),
      1 => _deadlines(analysis.deadlines),
      2 => _actions(analysis.actions),
      _ => _replies(context, analysis.replies),
    };
  }

  List<Widget> _summary(AnalysisSummary summary) => [
    InfoPanel(
      title: 'In plain English',
      body: summary.explanation,
      icon: Icons.auto_awesome_outlined,
    ),
    const SizedBox(height: 16),
    _Source(label: 'From your document', quote: summary.source),
    const SizedBox(height: 16),
    if (summary.amountCents case final cents?)
      _AmountPanel(cents: cents, confidence: summary.confidence)
    else
      const InfoPanel(
        title: 'Amount not stated',
        body: 'No amount could be traced to this document. Confidence: low. Verify on your original letter.',
        icon: Icons.payments_outlined,
      ),
    if (summary.codes.isNotEmpty) ...[
      const SizedBox(height: 20),
      Text('Codes found', style: Theme.of(context).textTheme.titleMedium),
      const SizedBox(height: 8),
      for (final code in summary.codes) ...[
        _CodeCard(code: code),
        const SizedBox(height: 12),
      ],
    ],
  ];

  List<Widget> _deadlines(List<AnalysisDeadline> deadlines) {
    if (deadlines.isEmpty) {
      return const [
        InfoPanel(
          title: 'No deadline stated',
          body: 'No date or response window could be traced to this document. No countdown was calculated. Verify on your original letter.',
          icon: Icons.event_outlined,
        ),
      ];
    }
    return [
      for (final deadline in deadlines) ...[
        _DeadlinePanel(deadline: deadline),
        const SizedBox(height: 12),
        _Source(label: 'From your document', quote: deadline.source),
        const SizedBox(height: 20),
      ],
      const Text(
        'Deadlines come from your document or a cited reference. Verify the date on your original letter.',
      ),
    ];
  }

  List<Widget> _actions(List<AnalysisAction> actions) {
    if (actions.isEmpty) {
      return const [
        InfoPanel(
          title: 'No actions were identified',
          body: 'Check your original letter for instructions. PostParse will not invent steps that are not in the document.',
          icon: Icons.checklist,
        ),
      ];
    }
    return [
      for (var i = 0; i < actions.length; i++) ...[
        _ActionPanel(index: i, action: actions[i]),
        const SizedBox(height: 12),
      ],
    ];
  }

  List<Widget> _replies(BuildContext context, List<AnalysisReply> replies) {
    if (replies.isEmpty) {
      return const [
        InfoPanel(
          title: 'No reply draft available',
          body: 'This document did not include enough detail for a suggested reply. Check your original letter before responding.',
          icon: Icons.mail_outline,
        ),
      ];
    }
    return [
      for (final reply in replies) ...[
        Text(reply.scenario, style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        const Text(
          'Review and personalize this draft before sending. Nothing is sent from this app.',
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: SelectableText(reply.draftText),
          ),
        ),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          onPressed: () async {
            await Clipboard.setData(ClipboardData(text: reply.draftText));
            if (!context.mounted) return;
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Draft copied. Review it before sending.'),
              ),
            );
          },
          icon: const Icon(Icons.copy_outlined),
          label: const Text('Copy draft'),
        ),
        const SizedBox(height: 24),
      ],
    ];
  }
}

class _OriginalDocumentScreen extends StatefulWidget {
  const _OriginalDocumentScreen({
    required this.controller,
    required this.documentId,
  });

  final AppController controller;
  final String documentId;

  @override
  State<_OriginalDocumentScreen> createState() =>
      _OriginalDocumentScreenState();
}

class _OriginalDocumentScreenState extends State<_OriginalDocumentScreen> {
  late Future<Uint8List> _bytes;

  @override
  void initState() {
    super.initState();
    _bytes = widget.controller.api.fetchDocumentBytes(widget.documentId);
  }

  void _retry() {
    setState(() {
      _bytes = widget.controller.api.fetchDocumentBytes(widget.documentId);
    });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Original document')),
    body: SafeArea(
      child: FutureBuilder<Uint8List>(
        future: _bytes,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            final error = snapshot.error;
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.error_outline, size: 40),
                    const SizedBox(height: 16),
                    Text(
                      error is ApiFailure
                          ? error.message
                          : 'This document could not be loaded. Try again.',
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: _retry,
                      child: const Text('Try again'),
                    ),
                  ],
                ),
              ),
            );
          }

          final bytes = snapshot.data!;
          if (_isPdf(bytes)) {
            return const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Text(
                  'This original is a PDF. Open PostParse on the web to read it here.',
                  textAlign: TextAlign.center,
                ),
              ),
            );
          }

          return InteractiveViewer(
            minScale: 0.5,
            maxScale: 5,
            child: Center(
              child: Image.memory(
                bytes,
                fit: BoxFit.contain,
                semanticLabel: 'Original document',
              ),
            ),
          );
        },
      ),
    ),
  );

  static bool _isPdf(Uint8List bytes) =>
      bytes.length >= 4 &&
      bytes[0] == 0x25 &&
      bytes[1] == 0x50 &&
      bytes[2] == 0x44 &&
      bytes[3] == 0x46;
}

class _AmountPanel extends StatelessWidget {
  const _AmountPanel({required this.cents, required this.confidence});

  final int cents;
  final Confidence confidence;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      margin: EdgeInsets.zero,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(Icons.payments_outlined, color: theme.colorScheme.primary),
            const SizedBox(height: 12),
            Text('Amount stated', style: theme.textTheme.titleMedium),
            const SizedBox(height: 4),
            AmountCountUp(cents: cents),
            const SizedBox(height: 8),
            Text(
              'Confidence: ${confidence.name}. Check the amount on your original letter before paying.',
            ),
          ],
        ),
      ),
    );
  }
}

class _DeadlinePanel extends StatefulWidget {
  const _DeadlinePanel({required this.deadline});

  final AnalysisDeadline deadline;

  @override
  State<_DeadlinePanel> createState() => _DeadlinePanelState();
}

class _DeadlinePanelState extends State<_DeadlinePanel>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pulse = AnimationController(
    vsync: this,
    duration: AppMotion.reveal,
  );
  late final Animation<double> _pulseScale = TweenSequence<double>([
    for (var i = 0; i < 2; i++) ...[
      TweenSequenceItem(
        tween: Tween(
          begin: 1.0,
          end: 1.015,
        ).chain(CurveTween(curve: AppMotion.standard)),
        weight: 25,
      ),
      TweenSequenceItem(
        tween: Tween(
          begin: 1.015,
          end: 1.0,
        ).chain(CurveTween(curve: AppMotion.standard)),
        weight: 25,
      ),
    ],
  ]).animate(_pulse);
  bool _pulseStarted = false;

  bool get _overdue => (widget.deadline.daysLeft ?? 1) < 0;
  bool get _dueSoon {
    final daysLeft = widget.deadline.daysLeft;
    return daysLeft != null && daysLeft >= 0 && daysLeft <= 7;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Attention runs at most twice, on entry only, and never loops (§11).
    if (_pulseStarted) return;
    _pulseStarted = true;
    if (_overdue && !MediaQuery.of(context).disableAnimations) {
      _pulse.forward();
    }
  }

  @override
  void dispose() {
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final semantic = theme.extension<AppSemanticTheme>()!;
    final railColor = _overdue
        ? semantic.danger
        : _dueSoon
        ? semantic.warning
        : theme.colorScheme.outlineVariant;
    final deadline = widget.deadline;

    return AnimatedBuilder(
      animation: _pulseScale,
      builder: (context, child) =>
          Transform.scale(scale: _pulseScale.value, child: child),
      child: Stack(
        children: [
          InfoPanel(
            title: deadline.label,
            body: [
              if (deadline.date != null) 'Due ${_formatDate(deadline.date!)}.',
              if (deadline.daysLeft != null) _daysLeftLabel(deadline.daysLeft!),
              if (deadline.derivation != null) deadline.derivation!,
            ].join(' '),
            icon: Icons.event_available_outlined,
          ),
          Positioned(
            left: 0,
            top: 18,
            bottom: 18,
            width: 4,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: railColor,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ActionPanel extends StatefulWidget {
  const _ActionPanel({required this.index, required this.action});

  final int index;
  final AnalysisAction action;

  @override
  State<_ActionPanel> createState() => _ActionPanelState();
}

class _ActionPanelState extends State<_ActionPanel> {
  bool _open = true;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final duration = MediaQuery.of(context).disableAnimations
        ? Duration.zero
        : AppMotion.base;
    final urgency = widget.action.urgency == Urgency.soon
        ? 'do this soon'
        : 'when you can';

    return Card(
      margin: EdgeInsets.zero,
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          InkWell(
            onTap: () => setState(() => _open = !_open),
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  Icon(Icons.checklist, color: theme.colorScheme.primary),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${widget.index + 1}. ${widget.action.step}',
                          style: theme.textTheme.titleMedium,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Urgency: $urgency.',
                          style: theme.textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  AnimatedRotation(
                    turns: _open ? 0.5 : 0,
                    duration: duration,
                    curve: AppMotion.standard,
                    child: const Icon(Icons.expand_more),
                  ),
                ],
              ),
            ),
          ),
          AnimatedCrossFade(
            duration: duration,
            sizeCurve: AppMotion.standard,
            firstCurve: AppMotion.standard,
            secondCurve: AppMotion.standard,
            crossFadeState: _open
                ? CrossFadeState.showSecond
                : CrossFadeState.showFirst,
            firstChild: const SizedBox(width: double.infinity),
            secondChild: Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
              child: Text(widget.action.howTo),
            ),
          ),
        ],
      ),
    );
  }
}

class _Source extends StatelessWidget {
  const _Source({required this.label, required this.quote});

  final String label;
  final String quote;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(label, style: Theme.of(context).textTheme.labelLarge),
      const SizedBox(height: 6),
      SelectableText('“$quote”'),
    ],
  );
}

class _CodeCard extends StatelessWidget {
  const _CodeCard({required this.code});

  final CodeReference code;

  @override
  Widget build(BuildContext context) {
    final reference = code.reference;
    return Card(
      margin: EdgeInsets.zero,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(code.code, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            if (reference != null) ...[
              Text(reference.title),
              const SizedBox(height: 8),
              Text(reference.explanation),
              const SizedBox(height: 8),
              Text(reference.verificationHint),
              const SizedBox(height: 8),
              SelectableText(
                reference.sourceUrl,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ] else
              const Text(
                'No verified reference entry was found for this code. Verify it on your original letter.',
              ),
            const SizedBox(height: 12),
            _Source(label: 'From your document', quote: code.source),
          ],
        ),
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

String _daysLeftLabel(int daysLeft) {
  if (daysLeft < 0) {
    final days = -daysLeft;
    return days == 1
        ? 'This deadline passed 1 day ago.'
        : 'This deadline passed $days days ago.';
  }
  if (daysLeft == 0) return 'Due today.';
  return daysLeft == 1 ? '1 day left.' : '$daysLeft days left.';
}
