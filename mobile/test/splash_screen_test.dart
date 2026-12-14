import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/core/theme/app_theme.dart';
import 'package:postparse/features/splash/presentation/splash_screen.dart';
import 'package:postparse/shared/widgets/brand_mark.dart';

Widget _app({bool reduceMotion = false}) {
  return MaterialApp(
    theme: postParseTheme(Brightness.light),
    builder: (context, child) => MediaQuery(
      data: MediaQuery.of(context).copyWith(disableAnimations: reduceMotion),
      child: child!,
    ),
    home: const SplashScreen(),
  );
}

void main() {
  testWidgets('splash shows the brand mark, name, and tagline without a spinner', (
    tester,
  ) async {
    await tester.pumpWidget(_app());
    expect(find.byType(BrandMark), findsOneWidget);
    expect(find.text('PostParse'), findsOneWidget);
    expect(find.text('Snap any bill. Decode it in seconds.'), findsOneWidget);
    expect(find.byType(ProgressIndicator), findsNothing);
    await tester.pumpAndSettle();
    expect(find.text('PostParse'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('splash shows final state instantly with reduced motion', (
    tester,
  ) async {
    await tester.pumpWidget(_app(reduceMotion: true));
    expect(find.text('PostParse'), findsOneWidget);
    expect(find.text('Snap any bill. Decode it in seconds.'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('splash fits small screens with large text', (tester) async {
    tester.view.physicalSize = const Size(320, 568);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      MaterialApp(
        theme: postParseTheme(Brightness.light),
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(context)
              .copyWith(textScaler: const TextScaler.linear(2)),
          child: child!,
        ),
        home: const SplashScreen(),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byType(BrandMark), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
