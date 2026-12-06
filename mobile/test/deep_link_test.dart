import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/main.dart';

void main() {
  group('deepLinkLocation', () {
    test('rebases the custom-scheme auth link onto a path location', () {
      expect(
        deepLinkLocation('postparse://auth?token=abc123_-'),
        '/auth?token=abc123_-',
      );
    });

    test('keeps the path when the link carries one', () {
      expect(deepLinkLocation('postparse://auth/extra?token=t'), '/auth/extra?token=t');
    });

    test('falls back to the root when the link has no host', () {
      expect(deepLinkLocation('postparse://'), '/');
    });

    test('passes plain locations through untouched', () {
      expect(deepLinkLocation('/'), '/');
      expect(deepLinkLocation('/auth?token=t'), '/auth?token=t');
    });
  });
}
