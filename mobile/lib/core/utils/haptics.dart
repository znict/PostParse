import 'package:flutter/services.dart';

/// Centralized haptics wrapper (AGENTS.md §11). Every call site goes through
/// this class so the whole app can be tuned or silenced in one place.
///
/// Usage: selectionClick on toggles, lightImpact on confirmations,
/// mediumImpact on success moments.
abstract final class Haptics {
  static bool enabled = true;

  static Future<void> selectionClick() async {
    if (!enabled) return;
    await HapticFeedback.selectionClick();
  }

  static Future<void> lightImpact() async {
    if (!enabled) return;
    await HapticFeedback.lightImpact();
  }

  static Future<void> mediumImpact() async {
    if (!enabled) return;
    await HapticFeedback.mediumImpact();
  }
}
