import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

import '../theme/app_motion.dart';

/// Scales a surface down slightly while pressed and springs back on release.
///
/// With [onTap] or [onPressedChanged] it is the tappable (a gesture detector
/// claims the tap); with neither it wraps a child that handles its own taps
/// (buttons) and only adds press feedback through a raw pointer listener, so
/// it never competes for the gesture. [enabled] turns all of this off.
/// [onTap] fires immediately — animation never delays interactivity. Renders
/// the final state instantly under reduced motion (AGENTS.md §11).
class PressableScale extends StatefulWidget {
  const PressableScale({
    super.key,
    required this.child,
    this.onTap,
    this.onPressedChanged,
    this.enabled = true,
    this.pressedScale = 0.97,
  });

  final Widget child;
  final VoidCallback? onTap;
  final ValueChanged<bool>? onPressedChanged;
  final bool enabled;
  final double pressedScale;

  @override
  State<PressableScale> createState() => _PressableScaleState();
}

class _PressableScaleState extends State<PressableScale>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: AppMotion.fast,
  );
  bool _reduceMotion = false;
  bool _pressed = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _reduceMotion = MediaQuery.of(context).disableAnimations;
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _press() {
    if (!widget.enabled || _reduceMotion || _pressed) return;
    _pressed = true;
    widget.onPressedChanged?.call(true);
    _controller.animateTo(
      1,
      duration: AppMotion.fast,
      curve: AppMotion.standard,
    );
  }

  void _release() {
    if (!_pressed) return;
    _pressed = false;
    widget.onPressedChanged?.call(false);
    if (_reduceMotion) {
      _controller.value = 0;
      return;
    }
    _controller.animateWith(
      SpringSimulation(AppMotion.spring, _controller.value, 0, 0),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (!widget.enabled) return widget.child;
    final content = AnimatedBuilder(
      animation: _controller,
      child: widget.child,
      builder: (context, child) => Transform.scale(
        scale: 1 - (1 - widget.pressedScale) * _controller.value,
        child: child,
      ),
    );
    if (widget.onTap != null || widget.onPressedChanged != null) {
      return GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => _press(),
        onTapUp: (_) => _release(),
        onTapCancel: _release,
        onTap: widget.onTap,
        child: content,
      );
    }
    return Listener(
      onPointerDown: (_) => _press(),
      onPointerUp: (_) => _release(),
      onPointerCancel: (_) => _release(),
      child: content,
    );
  }
}
