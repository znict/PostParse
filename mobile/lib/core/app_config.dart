import 'dart:convert';

import 'package:flutter/foundation.dart';

abstract final class AppConfig {
  static const String appName = 'PostParse';

  static const String apiBaseUrl = String.fromEnvironment(
    'POSTPARSE_API_BASE_URL',
    defaultValue: 'https://postparse.thedominion.life',
  );

  // Dart-defines come from .env values that may carry surrounding quotes or
  // stray whitespace; a padded client ID makes Google reject sign-in (28444).
  static String _clean(String value) {
    var cleaned = value.trim();
    if (cleaned.length >= 2 &&
        cleaned.startsWith('"') &&
        cleaned.endsWith('"')) {
      cleaned = cleaned.substring(1, cleaned.length - 1).trim();
    }
    return cleaned;
  }

  // String.fromEnvironment only resolves dart-defines in a const context.
  static const String _googleServerClientIdRaw = String.fromEnvironment(
    'GOOGLE_SERVER_CLIENT_ID',
  );
  static const String _googleIosClientIdRaw = String.fromEnvironment(
    'GOOGLE_IOS_CLIENT_ID',
  );

  static String get googleServerClientId => _clean(_googleServerClientIdRaw);
  static String get googleIosClientId => _clean(_googleIosClientIdRaw);

  static Uri get apiBaseUri {
    final uri = Uri.parse(apiBaseUrl);
    final local = uri.host == 'localhost' || uri.host == '10.0.2.2';
    if (uri.scheme != 'https' && !(kDebugMode && local)) {
      throw StateError('POSTPARSE_API_BASE_URL must use HTTPS.');
    }
    if (uri.hasQuery || uri.hasFragment) {
      throw StateError('POSTPARSE_API_BASE_URL must be an origin only.');
    }
    return uri;
  }

  static UserClaims? userFromToken(String token) {
    try {
      final parts = token.split('.');
      if (parts.length != 3) return null;
      final payload = jsonDecode(
        utf8.decode(base64Url.decode(base64Url.normalize(parts[1]))),
      );
      if (payload is! Map<String, dynamic>) return null;
      final id = payload['sub'];
      final email = payload['email'];
      if (id is! String || email is! String) return null;
      final name = payload['name'];
      return UserClaims(
        id: id,
        email: email,
        name: name is String ? name : null,
      );
    } catch (_) {
      return null;
    }
  }
}

class UserClaims {
  const UserClaims({required this.id, required this.email, this.name});

  final String id;
  final String email;
  final String? name;
}
