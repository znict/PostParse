import 'dart:async';

import 'package:flutter/material.dart';

import '../../../core/widgets/app_stagger.dart';
import '../../../shared/widgets/page_content.dart';
import '../../../shared/widgets/processing_scan.dart';

class ProgressScreen extends StatefulWidget {
  const ProgressScreen({super.key});

  @override
  State<ProgressScreen> createState() => _ProgressScreenState();
}

class _ProgressScreenState extends State<ProgressScreen> {
  int _stage = 0;
  Timer? _timer;
  static const _stages = ['Uploading', 'Reading', 'Decoding', 'Done'];

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(milliseconds: 800), (timer) {
      setState(() => _stage++);
      if (_stage == _stages.length - 1) timer.cancel();
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Sample walkthrough')),
    body: SafeArea(
      child: PageContent(
        children: [
          const SizedBox(height: 28),
          ProcessingScanVisual(
            scanning: _stage < _stages.length - 1,
            placeholderIcon: _stage == 3
                ? Icons.task_alt
                : Icons.document_scanner_outlined,
          ),
          const SizedBox(height: 24),
          Text(
            'A little less paperwork.\nA little more clarity.',
            style: Theme.of(context).textTheme.headlineSmall,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          const Text(
            'These stages are simulated for the sample. Nothing is uploaded or analyzed.',
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 28),
          Semantics(
            liveRegion: true,
            child: Text(
              'Sample stage: ${_stages[_stage]}',
              textAlign: TextAlign.center,
            ),
          ),
          const SizedBox(height: 12),
          LinearProgressIndicator(
            value: (_stage + 1) / _stages.length,
            minHeight: 6,
          ),
          const SizedBox(height: 20),
          AppStagger(
            children: [
              for (var i = 0; i < _stages.length; i++)
                ListTile(
                  leading: Icon(
                    i <= _stage
                        ? Icons.check_circle_outline
                        : Icons.circle_outlined,
                  ),
                  title: Text(_stages[i]),
                  subtitle: Text(
                    i < _stage || _stage == 3
                        ? 'Sample step complete'
                        : i == _stage
                        ? 'Previewing this step'
                        : 'Up next',
                  ),
                ),
            ],
          ),
          const SizedBox(height: 20),
          if (_stage == 3)
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('View sample results'),
            )
          else
            OutlinedButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel walkthrough'),
            ),
        ],
      ),
    ),
  );
}
