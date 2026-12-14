import 'package:flutter/material.dart';

import '../../../core/app_config.dart';
import '../../../core/theme/app_motion.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../core/widgets/app_fade_in.dart';
import '../../../shared/widgets/brand_mark.dart';

/// Branded splash shown while the stored session is restored.
///
/// Mirrors the native launch screen (brand gradient + white P mark) so the
/// handoff from the OS splash to the first Flutter frame is seamless.
class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      body: DecoratedBox(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [brandTeal, brandTealDeep],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const BrandMark(height: 112),
                  const SizedBox(height: 28),
                  AppFadeIn(
                    delay: AppMotion.staggerStep,
                    child: Text(
                      AppConfig.appName,
                      style: theme.textTheme.headlineMedium?.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.w700,
                        letterSpacing: -0.8,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  AppFadeIn(
                    delay: AppMotion.staggerStep * 2,
                    child: Text(
                      'Snap any bill. Decode it in seconds.',
                      textAlign: TextAlign.center,
                      style: theme.textTheme.bodyLarge?.copyWith(
                        color: Colors.white.withValues(alpha: 0.85),
                      ),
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
