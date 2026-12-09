import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../../core/theme/app_motion.dart';
import '../../core/theme/app_surfaces.dart';
import '../../core/theme/brand_tokens.dart';

/// Signature moment #1 (AGENTS.md §11): a document preview with a single scan
/// line sweeping top→bottom while the analysis is pending. Pass [imageBytes]
/// for the user's photo; otherwise a placeholder icon is shown (sample flow).
class ProcessingScanVisual extends StatelessWidget {
  const ProcessingScanVisual({
    super.key,
    this.imageBytes,
    this.scanning = true,
    this.placeholderIcon = Icons.document_scanner_outlined,
  });

  final Uint8List? imageBytes;
  final bool scanning;
  final IconData placeholderIcon;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return RepaintBoundary(
      child: Center(
        child: SizedBox(
          width: 168,
          child: AspectRatio(
            aspectRatio: 3 / 4,
            child: ClipRRect(
              borderRadius: AppShape.cardRadius,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (imageBytes case final bytes?)
                    Image.memory(
                      bytes,
                      fit: BoxFit.cover,
                      semanticLabel: 'Your document preview',
                    )
                  else
                    ColoredBox(
                      color: scheme.surfaceContainerHighest,
                      child: Center(
                        child: Icon(
                          placeholderIcon,
                          size: 48,
                          color: scheme.primary,
                        ),
                      ),
                    ),
                  if (scanning && !MediaQuery.of(context).disableAnimations)
                    const ScanLine(),
                  DecoratedBox(
                    decoration: BoxDecoration(
                      borderRadius: AppShape.cardRadius,
                      border: Border.all(color: scheme.outlineVariant),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// A single luminous band sweeping top→bottom once per [AppMotion.scanCycle].
/// Uses transform only; the band leaves the clipped stack at both ends.
class ScanLine extends StatefulWidget {
  const ScanLine({super.key});

  @override
  State<ScanLine> createState() => _ScanLineState();
}

class _ScanLineState extends State<ScanLine>
    with SingleTickerProviderStateMixin {
  static const double _bandHeight = 40;

  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: AppMotion.scanCycle,
  )..repeat();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final travel = constraints.maxHeight + _bandHeight;
      return IgnorePointer(
        child: AnimatedBuilder(
          animation: _controller,
          builder: (context, _) => Stack(
            fit: StackFit.expand,
            children: [
              Positioned(
                left: 0,
                right: 0,
                top: 0,
                height: _bandHeight,
                child: Transform.translate(
                  offset: Offset(
                    0,
                    -_bandHeight + _controller.value * travel,
                  ),
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [
                          brandTeal.withValues(alpha: 0),
                          brandTeal.withValues(alpha: .18),
                          brandTeal.withValues(alpha: .75),
                        ],
                        stops: const [0, .7, 1],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      );
    },
  );
}
