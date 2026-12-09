import 'package:flutter/material.dart';

/// Shape tokens (AGENTS.md §11): cards 16, sheets 24 (top corners), buttons 12,
/// inputs 12. Reference these instead of inline radii.
abstract final class AppShape {
  static const double card = 16;
  static const double sheet = 24;
  static const double button = 12;
  static const double input = 12;

  static const BorderRadius cardRadius = BorderRadius.all(
    Radius.circular(card),
  );
  static const BorderRadius sheetRadius = BorderRadius.vertical(
    top: Radius.circular(sheet),
  );
  static const BorderRadius buttonRadius = BorderRadius.all(
    Radius.circular(button),
  );
  static const BorderRadius inputRadius = BorderRadius.all(
    Radius.circular(input),
  );
}

/// Soft depth scale — large blur, low opacity, light and dark sets. Replaces
/// heavy Material shadows on custom surfaces.
abstract final class AppElevation {
  static const List<BoxShadow> cardLight = [
    BoxShadow(
      color: Color(0x0A17191C),
      blurRadius: 24,
      spreadRadius: -6,
      offset: Offset(0, 6),
    ),
  ];
  static const List<BoxShadow> raisedLight = [
    BoxShadow(
      color: Color(0x1217191C),
      blurRadius: 32,
      spreadRadius: -8,
      offset: Offset(0, 12),
    ),
  ];
  static const List<BoxShadow> modalLight = [
    BoxShadow(
      color: Color(0x1F17191C),
      blurRadius: 48,
      spreadRadius: -12,
      offset: Offset(0, 20),
    ),
  ];

  static const List<BoxShadow> cardDark = [
    BoxShadow(
      color: Color(0x66000000),
      blurRadius: 24,
      spreadRadius: -6,
      offset: Offset(0, 6),
    ),
  ];
  static const List<BoxShadow> raisedDark = [
    BoxShadow(
      color: Color(0x80000000),
      blurRadius: 32,
      spreadRadius: -8,
      offset: Offset(0, 12),
    ),
  ];
  static const List<BoxShadow> modalDark = [
    BoxShadow(
      color: Color(0x99000000),
      blurRadius: 48,
      spreadRadius: -12,
      offset: Offset(0, 20),
    ),
  ];

  static List<BoxShadow> card(Brightness brightness) =>
      brightness == Brightness.dark ? cardDark : cardLight;

  static List<BoxShadow> raised(Brightness brightness) =>
      brightness == Brightness.dark ? raisedDark : raisedLight;

  static List<BoxShadow> modal(Brightness brightness) =>
      brightness == Brightness.dark ? modalDark : modalLight;
}
