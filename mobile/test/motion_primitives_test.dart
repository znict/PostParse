import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/core/theme/app_motion.dart';
import 'package:postparse/core/theme/app_theme.dart';
import 'package:postparse/core/widgets/app_fade_in.dart';
import 'package:postparse/core/widgets/app_skeleton.dart';
import 'package:postparse/core/widgets/app_stagger.dart';
import 'package:postparse/core/widgets/pressable_scale.dart';
import 'package:postparse/features/auth/presentation/sign_in_screen.dart';
import 'package:postparse/features/results/presentation/analysis_results_screen.dart';

import 'test_support.dart';

Widget _wrap(Widget child, {bool disableAnimations = false}) => MaterialApp(
  theme: postParseTheme(Brightness.light),
  home: MediaQuery(
    data: MediaQueryData(disableAnimations: disableAnimations),
    child: Scaffold(body: Center(child: child)),
  ),
);

void main() {
  testWidgets('AppFadeIn renders its child under reduced motion', (
    tester,
  ) async {
    await tester.pumpWidget(
      _wrap(const AppFadeIn(child: Text('Hello')), disableAnimations: true),
    );
    expect(find.text('Hello'), findsOneWidget);
  });

  testWidgets('AppStagger reveals every child', (tester) async {
    await tester.pumpWidget(
      _wrap(
        const AppStagger(children: [Text('One'), Text('Two'), Text('Three')]),
      ),
    );
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text('One'), findsOneWidget);
    expect(find.text('Three'), findsOneWidget);
  });

  testWidgets('SkeletonList renders shimmer placeholders', (tester) async {
    await tester.pumpWidget(_wrap(const SkeletonList(count: 2)));
    expect(find.byType(AppSkeleton), findsNWidgets(8));
    await tester.pump(const Duration(milliseconds: 100));
  });

  testWidgets('PressableScale fires onTap', (tester) async {
    var taps = 0;
    await tester.pumpWidget(
      _wrap(
        PressableScale(
          onTap: () => taps++,
          child: const SizedBox(
            width: 120,
            height: 120,
            child: ColoredBox(color: Colors.teal),
          ),
        ),
      ),
    );
    await tester.tap(find.byType(PressableScale));
    expect(taps, 1);
  });

  testWidgets('results render final states under reduced motion', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: MediaQuery(
          data: const MediaQueryData(disableAnimations: true),
          child: AnalysisResultsScreen(
            controller: controller,
            analysis: sampleAnalysis(),
          ),
        ),
      ),
    );

    expect(find.text(r'$125.50'), findsOneWidget);
    await tester.tap(find.text('Deadlines'));
    await tester.pump();
    expect(find.text('Appeal deadline'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('section chips respond while the entrance is animating', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: AnalysisResultsScreen(
          controller: controller,
          analysis: sampleAnalysis(),
        ),
      ),
    );

    // No settle first: the header stagger is still running when the tap lands.
    await tester.tap(find.text('Deadlines'));
    await tester.pump();
    expect(find.text('Appeal deadline'), findsOneWidget);
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('result chips and buttons keep 44 px touch targets', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: AnalysisResultsScreen(
          controller: controller,
          analysis: sampleAnalysis(),
        ),
      ),
    );
    await tester.pumpAndSettle();

    for (final label in ['Summary', 'Deadlines', 'Actions']) {
      final size = tester.getSize(find.widgetWithText(ChoiceChip, label));
      expect(size.height, greaterThanOrEqualTo(44), reason: '$label height');
      expect(size.width, greaterThanOrEqualTo(44), reason: '$label width');
    }
    final readOriginal = tester.getSize(
      find.widgetWithText(OutlinedButton, 'Read the original'),
    );
    expect(readOriginal.height, greaterThanOrEqualTo(44));
    expect(tester.takeException(), isNull);
  });

  testWidgets('sign-in buttons respond during the wordmark entrance', (
    tester,
  ) async {
    final controller = (await tester.runAsync(
      () => buildTestController(signedIn: false),
    ))!;
    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        home: SignInScreen(controller: controller),
      ),
    );

    final google = tester.getSize(find.byKey(const Key('google-sign-in')));
    expect(google.height, greaterThanOrEqualTo(44));

    // No settle: the wordmark fade is still running when this tap lands.
    await tester.ensureVisible(find.byKey(const Key('email-sign-in')));
    await tester.tap(find.byKey(const Key('email-sign-in')));
    await tester.pump();
    await tester.pump(AppMotion.base);
    expect(find.byKey(const Key('email-field')), findsOneWidget);
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
