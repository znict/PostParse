import 'dart:typed_data';

import 'package:flutter_image_compress/flutter_image_compress.dart';
import 'package:mime/mime.dart';

const int maxUploadBytes = 10 * 1024 * 1024;

class PhotoValidationException implements Exception {
  const PhotoValidationException(this.message);

  final String message;
}

class SelectedPhoto {
  const SelectedPhoto({
    required this.bytes,
    required this.filename,
    required this.mimeType,
  });

  final Uint8List bytes;
  final String filename;
  final String mimeType;
}

class PreparedUpload {
  const PreparedUpload({
    required this.bytes,
    required this.filename,
    required this.mimeType,
  });

  final Uint8List bytes;
  final String filename;
  final String mimeType;
}

class PhotoPreprocessor {
  const PhotoPreprocessor();

  static const Set<String> supportedMimeTypes = {
    'image/jpeg',
    'image/png',
    'image/heic',
    'image/heif',
    'application/pdf',
  };

  static String? detectMimeType(String filename, Uint8List bytes) {
    final detected = lookupMimeType(filename, headerBytes: bytes);
    final normalized = detected?.toLowerCase();
    if (normalized == 'image/heif') return 'image/heic';
    return normalized;
  }

  static String? validateSelected({
    required Uint8List bytes,
    required String? mimeType,
    required String filename,
  }) {
    if (bytes.isEmpty) return 'Choose a photo that is not empty.';
    if (bytes.length > maxUploadBytes) {
      return 'Choose a photo smaller than 10 MB.';
    }

    final normalized = (mimeType ?? detectMimeType(filename, bytes))
        ?.toLowerCase()
        .replaceFirst('image/heif', 'image/heic');
    if (normalized == null || !supportedMimeTypes.contains(normalized)) {
      return 'Choose a JPG, PNG, HEIC, or PDF file.';
    }
    return null;
  }

  Future<PreparedUpload> prepare(SelectedPhoto photo) async {
    final error = validateSelected(
      bytes: photo.bytes,
      mimeType: photo.mimeType,
      filename: photo.filename,
    );
    if (error != null) throw PhotoValidationException(error);

    final mime =
        (photo.mimeType.isEmpty
                ? detectMimeType(photo.filename, photo.bytes)
                : photo.mimeType)
            ?.toLowerCase()
            .replaceFirst('image/heif', 'image/heic');

    if (mime == 'application/pdf') {
      return PreparedUpload(
        bytes: photo.bytes,
        filename: 'postparse-upload.pdf',
        mimeType: 'application/pdf',
      );
    }

    for (final quality in [92, 80, 65]) {
      final compressed = await FlutterImageCompress.compressWithList(
        photo.bytes,
        minWidth: 1,
        minHeight: 1,
        quality: quality,
        format: CompressFormat.jpeg,
        keepExif: false,
        autoCorrectionAngle: true,
      );
      if (compressed.isEmpty) {
        throw const PhotoValidationException(
          'This photo could not be prepared. Try another image.',
        );
      }
      if (compressed.length <= maxUploadBytes) {
        return PreparedUpload(
          bytes: compressed,
          filename: 'postparse-upload.jpg',
          mimeType: 'image/jpeg',
        );
      }
    }

    throw const PhotoValidationException(
      'The cleaned photo is still larger than 10 MB. Try a lower-resolution photo.',
    );
  }
}
