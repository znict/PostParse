import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:image_picker/image_picker.dart';
import 'package:postparse/core/theme/app_theme.dart';
import 'package:postparse/features/capture/presentation/capture_screen.dart';
import 'package:postparse/features/capture/presentation/preview_screen.dart';
import 'package:postparse/features/capture/presentation/progress_screen.dart';
import 'package:postparse/features/history/presentation/history_screen.dart';
import 'package:postparse/features/results/domain/sample_letter.dart';
import 'package:postparse/features/results/presentation/analysis_results_screen.dart';
import 'package:postparse/features/results/presentation/results_screen.dart';

import 'test_support.dart';

Future<void> tapVisible(WidgetTester tester, Finder finder) async {
  await tester.ensureVisible(finder);
  await tester.tap(finder);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('sample walkthrough completes and reaches sample results', (
    tester,
  ) async {
    String? copiedText;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (call) async {
        if (call.method == 'Clipboard.setData') {
          copiedText =
              (call.arguments as Map<Object?, Object?>)['text'] as String;
        }
        return null;
      },
    );
    addTearDown(
      () => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
        SystemChannels.platform,
        null,
      ),
    );

    final controller = await buildTestController(signedIn: false);
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: PreviewScreen(controller: controller),
      ),
    );
    expect(find.text(SampleLetter.original), findsOneWidget);
    await tester.ensureVisible(find.text('Start sample walkthrough'));
    await tester.tap(find.text('Start sample walkthrough'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Sample walkthrough'), findsOneWidget);
    // The sample scanner loops while a stage is active, so settle with
    // bounded pumps until the final stage stops the sweep.
    await tester.pump(const Duration(seconds: 3));
    expect(find.text('Sample stage: Done'), findsOneWidget);
    await tapVisible(tester, find.text('View sample results'));
    expect(find.text('Your sample decode'), findsOneWidget);
    expect(find.text(SampleLetter.summary), findsOneWidget);
    await tapVisible(tester, find.text('Deadlines'));
    expect(find.text('No deadline stated'), findsOneWidget);
    await tapVisible(tester, find.text('Actions'));
    expect(find.text('1. Choose how to receive updates'), findsOneWidget);
    await tapVisible(tester, find.text('Suggested replies'));
    expect(find.text(SampleLetter.reply), findsOneWidget);
    await tester.ensureVisible(find.text('Copy draft'));
    await tester.tap(find.text('Copy draft'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));
    expect(copiedText, SampleLetter.reply);
    expect(
      find.text('Draft copied. Review it before sending.'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('history reopens a real decode', (tester) async {
    final analysis = sampleAnalysis();
    final controller = (await tester.runAsync(
      () => buildTestController(history: [analysis]),
    ))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: Scaffold(
          body: HistoryScreen(controller: controller, onCapture: () {}),
        ),
      ),
    );

    expect(find.text('Explanation of benefits'), findsOneWidget);
    await tapVisible(tester, find.text('Explanation of benefits'));
    expect(find.text('Your decode'), findsOneWidget);
    await tapVisible(tester, find.text('Deadlines'));
    expect(find.textContaining('18 days left.'), findsOneWidget);
    expect(find.textContaining('Notice dated 11/02/2026'), findsOneWidget);
    expect(
      find.textContaining('PostParse is not legal, medical, or tax advice.'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('canceling sample progress cancels the timer safely', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Builder(
          builder: (context) => Scaffold(
            body: TextButton(
              onPressed: () => Navigator.push<void>(
                context,
                MaterialPageRoute(builder: (_) => const ProgressScreen()),
              ),
              child: const Text('Start'),
            ),
          ),
        ),
      ),
    );
    await tester.tap(find.text('Start'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    await tapVisible(tester, find.text('Cancel walkthrough'));
    await tester.pump(const Duration(seconds: 5));
    expect(find.text('Start'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  for (final width in [375.0, 768.0, 1280.0]) {
    for (final dark in [false, true]) {
      testWidgets(
        'capture and results fit width $width in ${dark ? 'dark' : 'light'} mode',
        (tester) async {
          tester.view.physicalSize = Size(width, 900);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.resetPhysicalSize);
          addTearDown(tester.view.resetDevicePixelRatio);
          final theme = postParseTheme(
            dark ? Brightness.dark : Brightness.light,
          );
          final controller = await buildTestController(signedIn: false);
          await tester.pumpWidget(
            MaterialApp(
              theme: theme,
              home: Scaffold(
                body: CaptureScreen(controller: controller, onViewPlans: () {}),
              ),
            ),
          );
          expect(tester.takeException(), isNull);

          await tester.pumpWidget(
            MaterialApp(
              theme: theme,
              home: AnalysisResultsScreen(
                controller: controller,
                analysis: sampleAnalysis(),
              ),
            ),
          );
          for (final section in [
            'Summary',
            'Deadlines',
            'Actions',
            'Suggested replies',
          ]) {
            await tapVisible(tester, find.text(section));
            expect(tester.takeException(), isNull);
          }

          await tester.pumpWidget(
            MaterialApp(theme: theme, home: const ResultsScreen()),
          );
          for (final section in [
            'Summary',
            'Deadlines',
            'Actions',
            'Suggested replies',
          ]) {
            await tapVisible(tester, find.text(section));
            expect(tester.takeException(), isNull);
          }
        },
      );
    }
  }

  testWidgets('results support enlarged text on a narrow display', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(375, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(context)
              .copyWith(textScaler: const TextScaler.linear(1.8)),
          child: child!,
        ),
        home: AnalysisResultsScreen(
          controller: controller,
          analysis: sampleAnalysis(),
        ),
      ),
    );
    for (final section in ['Deadlines', 'Actions', 'Suggested replies']) {
      await tapVisible(tester, find.text(section));
      expect(tester.takeException(), isNull);
    }
  });

  testWidgets('photo cancellation does not create a preview or error', (
    tester,
  ) async {
    final controller = await buildTestController(signedIn: false);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CaptureScreen(
            controller: controller,
            onViewPlans: () {},
            pickImage: (_) async => null,
          ),
        ),
      ),
    );
    await tapVisible(tester, find.text('Choose a photo'));
    expect(find.text('Photo unavailable'), findsNothing);
    expect(find.text('Check your photo'), findsNothing);
    expect(tester.takeException(), isNull);
  });

  testWidgets('photo permission failure has a recoverable message', (
    tester,
  ) async {
    final controller = await buildTestController(signedIn: false);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CaptureScreen(
            controller: controller,
            onViewPlans: () {},
            pickImage: (_) async =>
                throw PlatformException(code: 'camera_access_denied'),
          ),
        ),
      ),
    );
    await tapVisible(tester, find.text('Take a photo'));
    expect(find.text('Photo unavailable'), findsOneWidget);
    expect(find.textContaining('Check app permissions'), findsOneWidget);
    await tapVisible(tester, find.text('Explore a sample letter'));
    expect(find.text(SampleLetter.original), findsOneWidget);
  });

  testWidgets('empty and oversized photos are rejected', (tester) async {
    for (final entry in [
      (0, 'Choose a photo that is not empty.'),
      (10 * 1024 * 1024 + 1, 'Choose a photo smaller than 10 MB.'),
    ]) {
      final controller = await buildTestController(signedIn: false);
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: CaptureScreen(
              key: ValueKey(entry.$1),
              controller: controller,
              onViewPlans: () {},
              pickImage: (_) async => XFile.fromData(
                Uint8List(entry.$1),
                name: 'sample.png',
                mimeType: 'image/png',
              ),
            ),
          ),
        ),
      );
      await tapVisible(tester, find.text('Choose a photo'));
      expect(find.text(entry.$2), findsOneWidget);
    }
  });
}
