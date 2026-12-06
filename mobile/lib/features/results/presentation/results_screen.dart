import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../shared/widgets/page_content.dart';
import '../domain/sample_letter.dart';

class ResultsScreen extends StatefulWidget {
  const ResultsScreen({super.key});

  @override
  State<ResultsScreen> createState() => _ResultsScreenState();
}

class _ResultsScreenState extends State<ResultsScreen> {
  int _section = 0;
  static const _sections = [
    'Summary',
    'Deadlines',
    'Actions',
    'Suggested replies',
  ];

  void _original() {
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (context) => const SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(24, 8, 24, 40),
        child: SelectableText(SampleLetter.original),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Your sample decode')),
    body: SafeArea(
      child: PageContent(
        children: [
          const Text('SAMPLE • HOA LETTER'),
          const SizedBox(height: 12),
          Text(
            SampleLetter.title,
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 8),
          const Text(
            'An illustrative result from the sample letter, not your document. No AI analysis was run.',
          ),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: _original,
            icon: const Icon(Icons.description_outlined),
            label: const Text('Read sample original'),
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
          const SizedBox(height: 20),
          ..._content(context),
          const SizedBox(height: 24),
          const Text(SampleLetter.disclaimer),
          const SizedBox(height: 8),
          const Text('Check your original letter before taking action.'),
        ],
      ),
    ),
  );

  List<Widget> _content(BuildContext context) => switch (_section) {
    0 => [
      const InfoPanel(
        title: 'In plain English',
        body: SampleLetter.summary,
        icon: Icons.auto_awesome_outlined,
      ),
      const SizedBox(height: 16),
      const _Source(quote: SampleLetter.requestSource),
      const SizedBox(height: 16),
      const InfoPanel(
        title: 'Amount not stated',
        body: 'No amount appears in this sample. Confidence: low. Verify on your original letter.',
        icon: Icons.payments_outlined,
      ),
    ],
    1 => [
      const InfoPanel(
        title: 'No deadline stated',
        body: 'No date or response window appears in this sample. No countdown has been calculated. Confidence: low. Verify on your original letter.',
        icon: Icons.event_outlined,
      ),
      const SizedBox(height: 16),
      const Text(
        'A deadline will only be shown when it can be traced to the document or a supported reference. Its derivation will appear alongside it.',
      ),
    ],
    2 => [
      const InfoPanel(
        title: '1. Choose how to receive updates',
        body: 'Decide whether email or mail works better for you. No urgency is stated in the sample.',
        icon: Icons.checklist,
      ),
      const SizedBox(height: 12),
      const _Source(quote: SampleLetter.requestSource),
      const SizedBox(height: 16),
      const InfoPanel(
        title: '2. Contact the association office',
        body: 'Use contact information you have independently verified. The sample does not provide an address or phone number.',
        icon: Icons.forum_outlined,
      ),
      const SizedBox(height: 12),
      const _Source(quote: SampleLetter.contactSource),
    ],
    _ => [
      Text(
        'Ask how to update your preferences',
        style: Theme.of(context).textTheme.titleLarge,
      ),
      const SizedBox(height: 12),
      const Text(
        'Review and personalize this draft before sending. Nothing is sent from this app.',
      ),
      const SizedBox(height: 16),
      const Card(
        child: Padding(
          padding: EdgeInsets.all(20),
          child: SelectableText(SampleLetter.reply),
        ),
      ),
      const SizedBox(height: 12),
      OutlinedButton.icon(
        onPressed: () async {
          await Clipboard.setData(
            const ClipboardData(text: SampleLetter.reply),
          );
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
      const SizedBox(height: 12),
      const _Source(quote: SampleLetter.contactSource),
    ],
  };
}

class _Source extends StatelessWidget {
  const _Source({required this.quote});
  final String quote;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(
        'From the sample letter',
        style: Theme.of(context).textTheme.labelLarge,
      ),
      const SizedBox(height: 6),
      SelectableText('“$quote”'),
    ],
  );
}
