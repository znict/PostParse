import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/main.dart';

void main() {
  testWidgets('shows the PostParse shell with three tabs', (tester) async {
    await tester.pumpWidget(const PostParseApp());

    expect(find.text('PostParse'), findsOneWidget);
    expect(find.text('Capture'), findsOneWidget);
    expect(find.text('History'), findsOneWidget);
    expect(find.text('Settings'), findsOneWidget);
  });
}
