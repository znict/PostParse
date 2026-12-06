import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/core/theme/brand_tokens.dart';
import 'package:postparse/features/history/presentation/history_screen.dart';
import 'package:postparse/features/paywall/presentation/paywall_screen.dart';
import 'package:postparse/features/results/presentation/analysis_results_screen.dart';
import 'package:postparse/features/settings/presentation/settings_screen.dart';
import 'package:postparse/features/usage/presentation/usage_screen.dart';

import 'test_support.dart';

Widget _app(
  Widget screen, {
  Brightness brightness = Brightness.light,
  double textScale = 1,
}) {
  return MaterialApp(
    theme: ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: brandTeal,
        brightness: brightness,
      ),
    ),
    builder: (context, child) => MediaQuery(
      data: MediaQuery.of(context)
          .copyWith(textScaler: TextScaler.linear(textScale)),
      child: child!,
    ),
    home: Scaffold(body: screen),
  );
}

void main() {
  testWidgets('empty history offers capture', (tester) async {
    var captures = 0;
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      _app(HistoryScreen(controller: controller, onCapture: () => captures++)),
    );

    expect(find.text('A little clarity starts here'), findsOneWidget);
    expect(find.textContaining('No decoded documents yet'), findsOneWidget);
    await tester.tap(find.text('Capture a document'));
    expect(captures, 1);
    expect(tester.takeException(), isNull);
  });

  testWidgets('history lists real decodes and opens results', (tester) async {
    final controller = (await tester.runAsync(
      () => buildTestController(history: [sampleAnalysis()]),
    ))!;
    await tester.pumpWidget(
      _app(HistoryScreen(controller: controller, onCapture: () {})),
    );

    expect(find.text('Explanation of benefits'), findsOneWidget);
    expect(find.textContaining('Medical bill'), findsOneWidget);
    await tester.tap(find.text('Explanation of benefits'));
    await tester.pumpAndSettle();
    expect(find.text('Your decode'), findsOneWidget);
    expect(find.text('Explanation of benefits'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('plans show accurate terms and block unconfigured purchases', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(_app(PaywallScreen(controller: controller)));

    expect(find.text('3 analyses per calendar month'), findsOneWidget);
    expect(find.text(r'$4.99/month'), findsOneWidget);
    expect(find.text('Unlimited analyses'), findsOneWidget);
    expect(
      find.text('Summary, deadlines, actions, and suggested replies.'),
      findsNWidgets(2),
    );
    expect(find.text('Purchases not available'), findsOneWidget);
    final purchase = find.byKey(const Key('purchase-pro'));
    await tester.ensureVisible(purchase);
    expect(tester.widget<FilledButton>(purchase).onPressed, isNull);
    expect(
      find.textContaining('Payment is charged to your app store account'),
      findsOneWidget,
    );
  });

  testWidgets('plans back button returns to the previous route', (
    tester,
  ) async {
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      _app(
        Builder(
          builder: (context) => TextButton(
            onPressed: () => Navigator.of(context).push<void>(
              MaterialPageRoute(
                builder: (_) => PaywallScreen(controller: controller),
              ),
            ),
            child: const Text('Open plans'),
          ),
        ),
      ),
    );
    await tester.tap(find.text('Open plans'));
    await tester.pumpAndSettle();
    await tester.tap(find.byType(BackButton));
    await tester.pumpAndSettle();
    expect(find.text('Open plans'), findsOneWidget);
    expect(find.byType(PaywallScreen), findsNothing);
  });

  testWidgets('settings shows the account, themes, and plans', (tester) async {
    var mode = ThemeMode.system;
    var planOpens = 0;
    final selections = <ThemeMode>[];
    final controller = (await tester.runAsync(buildTestController))!;
    await tester.pumpWidget(
      _app(
        StatefulBuilder(
          builder: (context, setState) => SettingsScreen(
            controller: controller,
            themeMode: mode,
            onThemeChanged: (value) {
              selections.add(value);
              setState(() => mode = value);
            },
            onViewPlans: () => planOpens++,
          ),
        ),
      ),
    );

    for (final entry in {
      'Dark': ThemeMode.dark,
      'Light': ThemeMode.light,
      'System': ThemeMode.system,
    }.entries) {
      await tester.tap(find.byType(DropdownButton<ThemeMode>));
      await tester.pumpAndSettle();
      await tester.tap(find.text(entry.key).last);
      await tester.pumpAndSettle();
      expect(mode, entry.value);
      expect(
        tester
            .widget<DropdownButton<ThemeMode>>(
              find.byType(DropdownButton<ThemeMode>),
            )
            .value,
        entry.value,
      );
    }
    expect(selections, [ThemeMode.dark, ThemeMode.light, ThemeMode.system]);
    expect(find.text('Test Member'), findsOneWidget);
    expect(find.text('member@example.com'), findsOneWidget);
    expect(find.textContaining('Free plan: 1 of 3'), findsOneWidget);
    expect(find.textContaining('only for this session'), findsOneWidget);
    expect(find.textContaining('not enabled in this version'), findsOneWidget);
    expect(find.textContaining('private storage'), findsOneWidget);
    expect(
      find.textContaining('PostParse is not legal, medical, or tax advice.'),
      findsOneWidget,
    );

    await tester.ensureVisible(find.text('Sign out'));
    await tester.tap(find.byKey(const Key('settings-sign-out')));
    await tester.pumpAndSettle();
    expect(find.text('Sign out?'), findsOneWidget);
    await tester.tap(find.text('Stay signed in'));
    await tester.pumpAndSettle();

    await tester.ensureVisible(find.text('View plans'));
    await tester.tap(find.text('View plans'));
    expect(planOpens, 1);
    expect(tester.takeException(), isNull);
  });

  testWidgets('usage screen explains free quota', (tester) async {
    final controller = (await tester.runAsync(
      () => buildTestController(usage: sampleUsage(count: 3)),
    ))!;
    await tester.pumpWidget(_app(UsageScreen(controller: controller)));

    expect(find.text('Free plan'), findsOneWidget);
    expect(find.text('3 of 3 free analyses used'), findsOneWidget);
    expect(
      find.textContaining('all of this month’s free analyses'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  for (final width in [375.0, 768.0, 1280.0]) {
    for (final brightness in Brightness.values) {
      testWidgets('screens scroll at $width in $brightness with large text', (
        tester,
      ) async {
        tester.view.physicalSize = Size(width, 812);
        tester.view.devicePixelRatio = 1;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);

        final emptyController = (await tester.runAsync(buildTestController))!;
        final filledController = (await tester.runAsync(
          () => buildTestController(history: [sampleAnalysis()]),
        ))!;

        final screens = <Widget>[
          HistoryScreen(controller: emptyController, onCapture: () {}),
          HistoryScreen(controller: filledController, onCapture: () {}),
          PaywallScreen(controller: emptyController),
          SettingsScreen(
            controller: emptyController,
            themeMode: ThemeMode.system,
            onThemeChanged: (_) {},
            onViewPlans: () {},
          ),
          UsageScreen(controller: emptyController),
          AnalysisResultsScreen(
            controller: filledController,
            analysis: sampleAnalysis(),
          ),
        ];

        for (final screen in screens) {
          await tester.pumpWidget(
            _app(screen, brightness: brightness, textScale: 2),
          );
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          final scroll = find.byType(Scrollable).first;
          await tester.drag(scroll, const Offset(0, -1800));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
        }
      });
    }
  }
}
