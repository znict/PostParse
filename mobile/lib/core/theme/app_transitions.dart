import 'package:flutter/material.dart';

import 'app_motion.dart';

/// The app's single page transition: the incoming page fades in and slides up
/// slightly while the outgoing page fades out first. Route timelines run 300 ms,
/// so the intervals map to the kit's 120 ms fade-out and ≈220 ms fade-plus-slide
/// (easeOutCubic). iOS and macOS keep the native Cupertino transition so the
/// interactive swipe-back gesture survives.
class FadeThroughPageTransitionsBuilder extends PageTransitionsBuilder {
  const FadeThroughPageTransitionsBuilder();

  static final Animatable<Offset> _slide = Tween<Offset>(
    begin: const Offset(0, 0.03),
    end: Offset.zero,
  );

  @override
  Widget buildTransitions<T>(
    PageRoute<T> route,
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) {
    if (MediaQuery.of(context).disableAnimations) return child;
    final incoming = CurvedAnimation(
      parent: animation,
      curve: const Interval(0.25, 1, curve: AppMotion.standard),
    );
    final outgoing = ReverseAnimation(
      CurvedAnimation(
        parent: secondaryAnimation,
        curve: const Interval(0, 0.4, curve: AppMotion.standard),
      ),
    );
    return FadeTransition(
      opacity: outgoing,
      child: FadeTransition(
        opacity: incoming,
        child: SlideTransition(
          position: _slide.animate(incoming),
          child: child,
        ),
      ),
    );
  }
}
