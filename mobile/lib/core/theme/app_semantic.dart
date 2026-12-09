import 'package:flutter/material.dart';

/// Semantic status colors for deadlines and feedback (AGENTS.md §11).
///
/// Overdue = danger, due ≤ 7 days = warning, safe = success. Every pair below
/// passes WCAG AA against its theme surface. Registered as a ThemeExtension so
/// screens read them from Theme data instead of inline hex values.
@immutable
class AppSemanticTheme extends ThemeExtension<AppSemanticTheme> {
  const AppSemanticTheme({
    required this.success,
    required this.successContainer,
    required this.warning,
    required this.warningContainer,
    required this.danger,
    required this.dangerContainer,
  });

  final Color success;
  final Color successContainer;
  final Color warning;
  final Color warningContainer;
  final Color danger;
  final Color dangerContainer;

  static const AppSemanticTheme light = AppSemanticTheme(
    success: Color(0xFF15803D),
    successContainer: Color(0xFFDCFCE7),
    warning: Color(0xFFB45309),
    warningContainer: Color(0xFFFEF3C7),
    danger: Color(0xFFB91C1C),
    dangerContainer: Color(0xFFFEE2E2),
  );

  static const AppSemanticTheme dark = AppSemanticTheme(
    success: Color(0xFF4ADE80),
    successContainer: Color(0xFF14351F),
    warning: Color(0xFFFBBF24),
    warningContainer: Color(0xFF3B2A05),
    danger: Color(0xFFF87171),
    dangerContainer: Color(0xFF3B0D0D),
  );

  @override
  AppSemanticTheme copyWith({
    Color? success,
    Color? successContainer,
    Color? warning,
    Color? warningContainer,
    Color? danger,
    Color? dangerContainer,
  }) => AppSemanticTheme(
    success: success ?? this.success,
    successContainer: successContainer ?? this.successContainer,
    warning: warning ?? this.warning,
    warningContainer: warningContainer ?? this.warningContainer,
    danger: danger ?? this.danger,
    dangerContainer: dangerContainer ?? this.dangerContainer,
  );

  @override
  AppSemanticTheme lerp(ThemeExtension<AppSemanticTheme>? other, double t) {
    if (other is! AppSemanticTheme) return this;
    return AppSemanticTheme(
      success: Color.lerp(success, other.success, t)!,
      successContainer: Color.lerp(
        successContainer,
        other.successContainer,
        t,
      )!,
      warning: Color.lerp(warning, other.warning, t)!,
      warningContainer: Color.lerp(
        warningContainer,
        other.warningContainer,
        t,
      )!,
      danger: Color.lerp(danger, other.danger, t)!,
      dangerContainer: Color.lerp(dangerContainer, other.dangerContainer, t)!,
    );
  }
}
