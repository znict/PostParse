import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/features/capture/data/photo_preprocessor.dart';

void main() {
  test('rejects empty files', () {
    expect(
      PhotoPreprocessor.validateSelected(
        bytes: Uint8List(0),
        mimeType: 'image/jpeg',
        filename: 'empty.jpg',
      ),
      'Choose a photo that is not empty.',
    );
  });

  test('rejects files over 10 MB', () {
    expect(
      PhotoPreprocessor.validateSelected(
        bytes: Uint8List(maxUploadBytes + 1),
        mimeType: 'image/jpeg',
        filename: 'large.jpg',
      ),
      'Choose a photo smaller than 10 MB.',
    );
  });

  test('rejects unsupported media', () {
    expect(
      PhotoPreprocessor.validateSelected(
        bytes: Uint8List.fromList([1, 2, 3]),
        mimeType: 'text/plain',
        filename: 'notes.txt',
      ),
      'Choose a JPG, PNG, HEIC, or PDF file.',
    );
  });

  test('accepts images and PDFs allowed by the server', () {
    for (final mime in [
      'image/jpeg',
      'image/png',
      'image/heic',
      'application/pdf',
    ]) {
      expect(
        PhotoPreprocessor.validateSelected(
          bytes: Uint8List.fromList([1, 2, 3]),
          mimeType: mime,
          filename: 'document',
        ),
        isNull,
      );
    }
  });

  test('normalizes HEIF to HEIC', () {
    expect(
      PhotoPreprocessor.validateSelected(
        bytes: Uint8List.fromList([1, 2, 3]),
        mimeType: 'image/heif',
        filename: 'photo.heic',
      ),
      isNull,
    );
  });
}
