import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/main.dart';

void main() {
  testWidgets('shell switches sections from the bottom navigation', (tester) async {
    await tester.pumpWidget(const PostParseApp());

    expect(find.text('PostParse'), findsOneWidget);
    expect(find.text('Capture coming soon'), findsOneWidget);
    expect(find.text('Capture'), findsOneWidget);
    expect(find.text('History'), findsOneWidget);
    expect(find.text('Settings'), findsOneWidget);

    await tester.tap(find.text('History'));
    await tester.pumpAndSettle();
    expect(find.text('History coming soon'), findsOneWidget);
    expect(find.text('Capture coming soon'), findsNothing);

    await tester.tap(find.text('Settings'));
    await tester.pumpAndSettle();
    expect(find.text('Settings coming soon'), findsOneWidget);
    expect(find.text('History coming soon'), findsNothing);
  });
}