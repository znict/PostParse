import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:image_picker/image_picker.dart';
import 'package:postparse/core/theme/app_theme.dart';
import 'package:postparse/features/capture/presentation/capture_screen.dart';

import 'test_support.dart';

void main() {
  testWidgets('selected photo opens a confirm step for real analysis', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    final bytes = base64Decode(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aJ1sAAAAASUVORK5CYII=',
    );
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: Scaffold(
          body: CaptureScreen(
            controller: controller,
            onViewPlans: () {},
            pickImage: (_) async =>
                XFile.fromData(bytes, name: 'test.png', mimeType: 'image/png'),
          ),
        ),
      ),
    );
    await tester.ensureVisible(find.text('Choose a photo'));
    await tester.tap(find.text('Choose a photo'));
    await tester.pumpAndSettle();
    expect(find.text('Check your photo'), findsOneWidget);
    expect(find.textContaining('stays on this screen'), findsOneWidget);
    expect(find.text('Your sample decode'), findsNothing);
    final button = tester.widget<FilledButton>(
      find.widgetWithText(FilledButton, 'Analyze this document'),
    );
    expect(button.onPressed, isNotNull);
    await tester.ensureVisible(find.text('Choose another photo'));
    await tester.tap(find.text('Choose another photo'));
    await tester.pumpAndSettle();
    expect(find.text('Check your photo'), findsNothing);
    expect(tester.takeException(), isNull);
  });

  testWidgets('unsupported file types are rejected before preview', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: Scaffold(
          body: CaptureScreen(
            controller: controller,
            onViewPlans: () {},
            pickImage: (_) async => XFile.fromData(
              Uint8List.fromList(utf8.encode('not an image')),
              name: 'notes.txt',
              mimeType: 'text/plain',
            ),
          ),
        ),
      ),
    );
    await tester.ensureVisible(find.text('Choose a photo'));
    await tester.tap(find.text('Choose a photo'));
    await tester.pumpAndSettle();
    expect(find.text('Choose a JPG, PNG, HEIC, or PDF file.'), findsOneWidget);
    expect(find.text('Check your photo'), findsNothing);
    expect(tester.takeException(), isNull);
  });
}
