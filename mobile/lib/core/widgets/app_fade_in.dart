import 'dart:async';

import 'package:flutter/material.dart';

import '../theme/app_motion.dart';

/// Fades its child in with an 8 px rise on first build.
///
/// The child is laid out from the first frame, so the entrance never shifts
/// surrounding content. Renders the final state instantly when the platform
/// asks for reduced motion (AGENTS.md §11).
class AppFadeIn extends StatefulWidget {
  const AppFadeIn({
    super.key,
    required this.child,
    this.delay = Duration.zero,
    this.duration = AppMotion.base,
    this.curve = AppMotion.entrance,
    this.offsetY = 8,
  });

  final Widget child;
  final Duration delay;
  final Duration duration;
  final Curve curve;
  final double offsetY;

  @override
  State<AppFadeIn> createState() => _AppFadeInState();
}

class _AppFadeInState extends State<AppFadeIn> {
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
        child: Transform.translate(
          offset: Offset(0, widget.offsetY * (1 - value)),
          child: child,
        ),
      ),
    );
  }
}
