import 'dart:async';

import 'package:flutter/material.dart';

import '../theme/app_motion.dart';

/// Fades in while settling from [beginScale] to 1.0 on first build. The child
/// is laid out from the first frame, so the entrance never shifts surrounding
/// content. Renders the final state instantly under reduced motion
/// (AGENTS.md §11).
class AppScaleIn extends StatefulWidget {
  const AppScaleIn({
    super.key,
    required this.child,
    this.delay = Duration.zero,
    this.duration = AppMotion.base,
    this.curve = AppMotion.entrance,
    this.beginScale = 0.96,
  });

  final Widget child;
  final Duration delay;
  final Duration duration;
  final Curve curve;
  final double beginScale;

  @override
  State<AppScaleIn> createState() => _AppScaleInState();
}

class _AppScaleInState extends State<AppScaleIn> {
  bool _visible = false;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    if (widget.delay == Duration.zero) {
      _visible = true;
    } else {
      _timer = Timer(widget.delay, () {
        if (mounted) setState(() => _visible = true);
      });
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.of(context).disableAnimations) return widget.child;
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: _visible ? 1 : 0),
      duration: widget.duration,
      curve: widget.curve,
      child: widget.child,
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: Transform.scale(
          scale: widget.beginScale + (1 - widget.beginScale) * value,
          child: child,
        ),
      ),
    );
  }
}
