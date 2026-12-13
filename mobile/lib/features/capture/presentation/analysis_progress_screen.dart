import 'dart:async';

import 'package:flutter/material.dart';

import '../../../core/api/api_client.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/app_motion.dart';
import '../../../core/utils/haptics.dart';
import '../../../core/widgets/app_stagger.dart';
import '../../../shared/widgets/page_content.dart';
import '../../../shared/widgets/processing_scan.dart';
import '../../usage_limit/presentation/usage_limit_screen.dart';
import '../../results/presentation/analysis_results_screen.dart';
import '../data/photo_preprocessor.dart';

enum _Stage { cleaning, uploading, reading, decoding, done }

class AnalysisProgressScreen extends StatefulWidget {
  const AnalysisProgressScreen({
    super.key,
    required this.controller,
    required this.photo,
  });

  final AppController controller;
  final SelectedPhoto photo;

  @override
  State<AnalysisProgressScreen> createState() => _AnalysisProgressScreenState();
}

class _AnalysisProgressScreenState extends State<AnalysisProgressScreen> {
  final PhotoPreprocessor _preprocessor = const PhotoPreprocessor();

  _Stage _stage = _Stage.cleaning;
  double? _uploadProgress;
  String? _error;
  bool _authenticationFailed = false;
  bool _usageLimitShown = false;
  Timer? _readingTimer;

  bool get _busy => _error == null;

  @override
  void initState() {
    super.initState();
    _start();
  }

  @override
  void dispose() {
    _readingTimer?.cancel();
    super.dispose();
  }

  Future<void> _start() async {
    setState(() {
      _stage = _Stage.cleaning;
      _uploadProgress = null;
      _error = null;
      _authenticationFailed = false;
    });

    try {
      final prepared = await _preprocessor.prepare(widget.photo);
      if (!mounted) return;
      setState(() => _stage = _Stage.uploading);

      final analysis = await widget.controller.analyze(
        bytes: prepared.bytes,
        filename: prepared.filename,
        mimeType: prepared.mimeType,
        onUploadProgress: (sent, total) {
          if (!mounted) return;
          final complete = total > 0 && sent >= total;
          setState(() {
            if (total > 0) {
              _uploadProgress = (sent / total).clamp(0, 1);
            }
            if (complete && _stage == _Stage.uploading) {
              _stage = _Stage.reading;
              _startReadingTimer();
            }
          });
        },
      );

      if (!mounted) return;
      _readingTimer?.cancel();
      setState(() => _stage = _Stage.done);
      unawaited(Haptics.lightImpact());
      await Future<void>.delayed(const Duration(milliseconds: 500));
      if (!mounted) return;
      await Navigator.pushReplacement<void, void>(
        context,
        MaterialPageRoute(
          builder: (_) => AnalysisResultsScreen(
            controller: widget.controller,
            analysis: analysis,
          ),
        ),
      );
    } on PhotoValidationException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } on ApiFailure catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.message;
        _authenticationFailed = error.isAuthentication;
      });
      if (error.isQuotaExceeded) {
        await _showUsageLimit();
      }
    } catch (_) {
      if (mounted) {
        setState(
          () => _error =
              'We could not analyze this document. Try a clearer photo or PDF.',
        );
      }
    }
  }

  void _startReadingTimer() {
    _readingTimer?.cancel();
    _readingTimer = Timer(const Duration(milliseconds: 1400), () {
      if (mounted && _stage == _Stage.reading) {
        setState(() => _stage = _Stage.decoding);
      }
    });
  }

  Future<void> _showUsageLimit() async {
    if (!mounted || _usageLimitShown) return;
    _usageLimitShown = true;
    await Navigator.push<void>(
      context,
      MaterialPageRoute(
        builder: (_) => UsageLimitScreen(controller: widget.controller),
      ),
    );
    if (!mounted) return;
    await widget.controller.refreshUsage();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return PopScope(
      canPop: !_busy,
      child: Scaffold(
        appBar: AppBar(title: const Text('Decoding your document')),
        body: SafeArea(
          child: RepaintBoundary(
            child: PageContent(
              children: [
                const SizedBox(height: 20),
                if (_error == null)
                  ProcessingScanVisual(
                    imageBytes: widget.photo.bytes,
                    scanning: _stage != _Stage.done,
                  )
                else
                  Icon(
                    _authenticationFailed
                        ? Icons.lock_clock_outlined
                        : Icons.error_outline,
                    size: 64,
                    color: theme.colorScheme.primary,
                  ),
                const SizedBox(height: 24),
                Text(
                  _error == null
                      ? 'A little less paperwork.\nA little more clarity.'
                      : 'We hit a snag',
                  style: theme.textTheme.headlineSmall,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                if (_error == null) ...[
                  const Text(
                    'This usually takes 10 to 30 seconds. Keep this screen open while we work.',
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 28),
                  Semantics(
                    liveRegion: true,
                    child: Text(
                      _stageLabel,
                      textAlign: TextAlign.center,
                      style: theme.textTheme.titleMedium,
                    ),
                  ),
                  const SizedBox(height: 12),
                  LinearProgressIndicator(
                    value: _stage == _Stage.uploading
                        ? (_uploadProgress ?? 0)
                        : _stage == _Stage.done
                        ? 1
                        : null,
                    minHeight: 6,
                  ),
                  const SizedBox(height: 20),
                  AppStagger(
                    children: [
                      for (final stage in const [
                        _Stage.cleaning,
                        _Stage.uploading,
                        _Stage.reading,
                        _Stage.decoding,
                      ])
                        ListTile(
                          leading: _stageIcon(context, stage),
                          title: Text(_stageName(stage)),
                          subtitle: Text(
                            _stage == stage
                                ? stage == _Stage.uploading
                                      ? 'Sending $_uploadPercentLabel'
                                      : 'In progress'
                                : _stage.index > stage.index
                                ? 'Complete'
                                : 'Up next',
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'We never add codes, amounts, or deadlines that are not in your document.',
                    textAlign: TextAlign.center,
                  ),
                ] else ...[
                  Semantics(
                    liveRegion: true,
                    child: InfoPanel(
                      title: _authenticationFailed
                          ? 'Sign in again'
                          : 'Analysis unavailable',
                      body: _error!,
                      icon: _authenticationFailed
                          ? Icons.lock_clock_outlined
                          : Icons.error_outline,
                    ),
                  ),
                  const SizedBox(height: 20),
                  if (_authenticationFailed)
                    FilledButton(
                      onPressed: () => Navigator.popUntil(
                        context,
                        (route) => route.isFirst,
                      ),
                      child: const Text('Return to sign in'),
                    )
                  else ...[
                    FilledButton.icon(
                      onPressed: _start,
                      icon: const Icon(Icons.refresh),
                      label: const Text('Try again'),
                    ),
                    const SizedBox(height: 12),
                    OutlinedButton(
                      onPressed: () => Navigator.pop(context),
                      child: const Text('Back to photo'),
                    ),
                  ],
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _stageIcon(BuildContext context, _Stage stage) {
    final icon = _stage.index > stage.index
        ? Icons.check_circle_outline
        : _stage == stage
        ? Icons.radio_button_checked
        : Icons.circle_outlined;
    return AnimatedSwitcher(
      duration: MediaQuery.of(context).disableAnimations
          ? Duration.zero
          : AppMotion.fast,
      transitionBuilder: (child, animation) =>
          ScaleTransition(scale: animation, child: child),
      child: Icon(icon, key: ValueKey(icon.codePoint)),
    );
  }

  String get _stageLabel => switch (_stage) {
    _Stage.cleaning => 'Cleaning your photo',
    _Stage.uploading => 'Uploading $_uploadPercentLabel',
    _Stage.reading => 'Reading your letter',
    _Stage.decoding => 'Decoding the details',
    _Stage.done => 'Done',
  };

  String get _uploadPercentLabel {
    final progress = _uploadProgress;
    if (progress == null) return '';
    return '${(progress * 100).round()}%';
  }

  static String _stageName(_Stage stage) => switch (stage) {
    _Stage.cleaning => 'Clean photo',
    _Stage.uploading => 'Upload',
    _Stage.reading => 'Read',
    _Stage.decoding => 'Decode',
    _Stage.done => 'Done',
  };
}
