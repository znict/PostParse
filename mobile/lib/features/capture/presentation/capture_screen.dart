import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/api/models.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../shared/widgets/page_content.dart';
import '../../capture/data/photo_preprocessor.dart';
import 'preview_screen.dart';

class CaptureScreen extends StatefulWidget {
  const CaptureScreen({
    super.key,
    required this.controller,
    required this.onViewPlans,
    this.pickImage,
  });

  final AppController controller;
  final VoidCallback onViewPlans;
  final Future<XFile?> Function(ImageSource source)? pickImage;

  @override
  State<CaptureScreen> createState() => _CaptureScreenState();
}

class _CaptureScreenState extends State<CaptureScreen> {
  bool _picking = false;
  String? _error;

  Future<void> _pick(ImageSource source) async {
    setState(() {
      _picking = true;
      _error = null;
    });
    try {
      final image =
          await (widget.pickImage?.call(source) ??
              ImagePicker().pickImage(
                source: source,
                requestFullMetadata: false,
              ));
      if (image == null || !mounted) return;
      final bytes = await image.readAsBytes();
      final mimeType =
          image.mimeType ?? PhotoPreprocessor.detectMimeType(image.name, bytes);
      final error = PhotoPreprocessor.validateSelected(
        bytes: bytes,
        mimeType: mimeType,
        filename: image.name,
      );
      if (error != null) {
        if (mounted) setState(() => _error = error);
        return;
      }
      if (!mounted) return;
      setState(() => _picking = false);
      await Navigator.push<void>(
        context,
        MaterialPageRoute(
          builder: (_) => PreviewScreen(
            controller: widget.controller,
            photo: SelectedPhoto(
              bytes: bytes,
              filename: image.name,
              mimeType: mimeType!,
            ),
          ),
        ),
      );
    } on PlatformException {
      if (mounted) {
        setState(
          () => _error = 'Camera or photos access is unavailable. Check app permissions in your device settings, or try a sample.',
        );
      }
    } catch (_) {
      if (mounted) {
        setState(
          () => _error = 'This photo could not be opened. Try another image or explore the sample.',
        );
      }
    } finally {
      if (mounted) setState(() => _picking = false);
    }
  }

  void _openSample() => Navigator.push<void>(
    context,
    MaterialPageRoute(
      builder: (_) => PreviewScreen(controller: widget.controller),
    ),
  );

  @override
  Widget build(BuildContext context) {
    final usage = widget.controller.usage;
    final theme = Theme.of(context);
    final usageLine = usage == null
        ? 'Checking your monthly usage…'
        : usage.unlimited
        ? 'Pro: unlimited analyses.'
        : usage.quotaExceeded
        ? 'You have used all ${usage.limit} free analyses this month.'
        : '${usage.count} of ${usage.limit} free analyses used this month.';

    return PageContent(
      children: [
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [brandTeal, brandTealDeep],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(28),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(
                Icons.document_scanner_outlined,
                size: 36,
                color: Colors.white,
              ),
              const SizedBox(height: 24),
              Text(
                'Snap any bill. Decode it in seconds.',
                style: theme.textTheme.headlineLarge?.copyWith(
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'Your mail, in plain English. Understand what it says and what to do next.',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 16,
                  height: 1.5,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),
        Text('Start with a clear photo', style: theme.textTheme.titleLarge),
        const SizedBox(height: 8),
        const Text(
          'One complete, well-lit page works best. Photos are cleaned on your device before upload.',
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          key: const Key('capture-camera'),
          onPressed: _picking ? null : () => _pick(ImageSource.camera),
          icon: const Icon(Icons.photo_camera_outlined),
          label: const Text('Take a photo'),
        ),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          key: const Key('capture-gallery'),
          onPressed: _picking ? null : () => _pick(ImageSource.gallery),
          icon: const Icon(Icons.photo_library_outlined),
          label: const Text('Choose a photo'),
        ),
        if (_picking)
          const Padding(
            padding: EdgeInsets.all(12),
            child: LinearProgressIndicator(),
          ),
        if (_error != null)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 16),
            child: Semantics(
              liveRegion: true,
              child: InfoPanel(
                title: 'Photo unavailable',
                body: _error!,
                icon: Icons.info_outline,
              ),
            ),
          ),
        const SizedBox(height: 8),
        TextButton.icon(
          onPressed: _openSample,
          icon: const Icon(Icons.play_circle_outline),
          label: const Text('Explore a sample letter'),
        ),
        const SizedBox(height: 20),
        const InfoPanel(
          title: 'Not a contract scanner.',
          body: 'Built for medical bills, parking tickets, tax notices, and HOA letters.',
          icon: Icons.mail_outline,
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'A little clarity, every month',
                  style: theme.textTheme.titleMedium,
                ),
                const SizedBox(height: 8),
                Text(usageLine),
                if (usage != null && !usage.unlimited) ...[
                  const SizedBox(height: 12),
                  LinearProgressIndicator(
                    value: (usage.count / usage.limit).clamp(0, 1),
                    minHeight: 6,
                  ),
                ],
                if (usage?.plan != SubscriptionPlan.pro) ...[
                  const SizedBox(height: 12),
                  OutlinedButton(
                    onPressed: widget.onViewPlans,
                    child: const Text('Compare plans'),
                  ),
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}
