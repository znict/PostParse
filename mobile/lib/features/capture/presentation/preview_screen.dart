import 'package:flutter/material.dart';

import '../../../core/app_controller.dart';
import '../../../core/widgets/app_scale_in.dart';
import '../../../shared/widgets/page_content.dart';
import '../../results/domain/sample_letter.dart';
import '../../results/presentation/results_screen.dart';
import '../data/photo_preprocessor.dart';
import 'analysis_progress_screen.dart';
import 'progress_screen.dart';

class PreviewScreen extends StatelessWidget {
  const PreviewScreen({super.key, required this.controller, this.photo});

  final AppController controller;
  final SelectedPhoto? photo;

  Future<void> _walkthrough(BuildContext context) async {
    final complete = await Navigator.push<bool>(
      context,
      MaterialPageRoute(builder: (_) => const ProgressScreen()),
    );
    if (!context.mounted || complete != true) return;
    await Navigator.push<void>(
      context,
      MaterialPageRoute(builder: (_) => const ResultsScreen()),
    );
  }

  Future<void> _analyze(BuildContext context) async {
    final selected = photo;
    if (selected == null) return;
    await Navigator.push<void>(
      context,
      MaterialPageRoute(
        builder: (_) =>
            AnalysisProgressScreen(controller: controller, photo: selected),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final sample = photo == null;
    final usage = controller.usage;

    return Scaffold(
      appBar: AppBar(
        title: Text(sample ? 'Preview sample letter' : 'Check your photo'),
      ),
      body: SafeArea(
        child: PageContent(
          children: [
            Text(
              sample
                  ? 'See where the answers come from.'
                  : 'Every detail matters.',
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 12),
            Text(
              sample
                  ? 'This fictional letter is only for exploring the app. It contains no personal data.'
                  : 'Check that all edges are visible and the words are sharp. Your photo stays on this screen until you start the analysis.',
            ),
            const SizedBox(height: 20),
            AppScaleIn(
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: sample
                      ? const SelectableText(SampleLetter.original)
                      : SizedBox(
                          height: 340,
                          child: InteractiveViewer(
                            child: Image.memory(
                              photo!.bytes,
                              fit: BoxFit.contain,
                              semanticLabel: 'Your selected document photo',
                              errorBuilder: (_, error, stack) => const Center(
                                child: Text(
                                  'This photo cannot be displayed. Try a JPEG, PNG, or HEIC image.',
                                ),
                              ),
                            ),
                          ),
                        ),
                ),
              ),
            ),
            const SizedBox(height: 20),
            if (sample) ...[
              FilledButton.icon(
                onPressed: () => _walkthrough(context),
                icon: const Icon(Icons.auto_awesome_outlined),
                label: const Text('Start sample walkthrough'),
              ),
              const SizedBox(height: 12),
              const Text(
                'The walkthrough does not use your free analyses.',
                textAlign: TextAlign.center,
              ),
            ] else ...[
              if (usage != null && !usage.unlimited)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(
                    usage.quotaExceeded
                        ? 'You have used all ${usage.limit} free analyses this month.'
                        : '${usage.limit - usage.count} of ${usage.limit} free analyses left this month.',
                    textAlign: TextAlign.center,
                  ),
                ),
              FilledButton.icon(
                key: const Key('analyze-document'),
                onPressed: () => _analyze(context),
                icon: const Icon(Icons.auto_awesome_outlined),
                label: const Text('Analyze this document'),
              ),
              const SizedBox(height: 12),
              const Text(
                'Your photo is uploaded to PostParse for analysis and stored privately. Only you can open the original.',
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 12),
              OutlinedButton(
                onPressed: () => Navigator.push<void>(
                  context,
                  MaterialPageRoute(
                    builder: (_) => PreviewScreen(controller: controller),
                  ),
                ),
                child: const Text('Explore a sample instead'),
              ),
            ],
            const SizedBox(height: 12),
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text(sample ? 'Back to capture' : 'Choose another photo'),
            ),
          ],
        ),
      ),
    );
  }
}
