import 'package:flutter/material.dart';

import 'brand_tokens.dart';

ThemeData postParseTheme(Brightness brightness) {
  final dark = brightness == Brightness.dark;
  final scheme =
      ColorScheme.fromSeed(
        seedColor: brandTeal,
        brightness: brightness,
      ).copyWith(
        primary: dark ? brandTeal : brandTealDeep,
        onPrimary: Colors.white,
        secondary: brandAmber,
        onSecondary: Colors.black,
        surface: dark ? const Color(0xFF171717) : Colors.white,
        onSurface: dark ? const Color(0xFFF5F5F5) : const Color(0xFF171717),
        surfaceContainerLow: dark
            ? const Color(0xFF222222)
            : const Color(0xFFF7F7F7),
        surfaceContainerHighest: dark
            ? const Color(0xFF303030)
            : const Color(0xFFF0F0F0),
        onSurfaceVariant: dark
            ? const Color(0xFFCCCCCC)
            : const Color(0xFF555555),
        outlineVariant: dark
            ? const Color(0xFF444444)
            : const Color(0xFFE5E5E5),
        error: dark ? brandAmber : const Color(0xFF171717),
      );
  final base = ThemeData(useMaterial3: true, colorScheme: scheme);
  return base.copyWith(
    scaffoldBackgroundColor: scheme.surface,
    textTheme: base.textTheme.copyWith(
      headlineLarge: base.textTheme.headlineLarge?.copyWith(
        fontWeight: FontWeight.w700,
        letterSpacing: -1.2,
        height: 1.15,
      ),
      headlineSmall: base.textTheme.headlineSmall?.copyWith(
        fontWeight: FontWeight.w700,
      ),
      titleLarge: base.textTheme.titleLarge?.copyWith(
        fontWeight: FontWeight.w700,
      ),
      bodyLarge: base.textTheme.bodyLarge?.copyWith(height: 1.5),
      bodyMedium: base.textTheme.bodyMedium?.copyWith(height: 1.5),
    ),
    appBarTheme: AppBarTheme(
      centerTitle: false,
      backgroundColor: scheme.surface,
      foregroundColor: scheme.onSurface,
      surfaceTintColor: Colors.transparent,
    ),
    cardTheme: CardThemeData(
      elevation: 0,
      color: scheme.surfaceContainerLow,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
        side: BorderSide(color: scheme.outlineVariant),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size(48, 52),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 52),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: scheme.surface,
      indicatorColor: brandTeal.withValues(alpha: .18),
      surfaceTintColor: Colors.transparent,
    ),
  );
}
