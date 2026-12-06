import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../api/models.dart';

abstract interface class LocalStore {
  Future<String?> readAuthToken();
  Future<void> writeAuthToken(String token);
  Future<void> clearAuthToken();
  Future<CachedHistory?> readHistory();
  Future<void> writeHistory(CachedHistory history);
  Future<void> clearHistory();
  Future<void> clearSessionData();
}

class SecureLocalStore implements LocalStore {
  SecureLocalStore({FlutterSecureStorage? storage})
    : _storage = storage ?? const FlutterSecureStorage();

  static const String _tokenKey = 'postparse_auth_token';
  static const String _historyKey = 'postparse_history_cache_v1';

  final FlutterSecureStorage _storage;

  @override
  Future<String?> readAuthToken() => _storage.read(key: _tokenKey);

  @override
  Future<void> writeAuthToken(String token) =>
      _storage.write(key: _tokenKey, value: token);

  @override
  Future<void> clearAuthToken() => _storage.delete(key: _tokenKey);

  @override
  Future<CachedHistory?> readHistory() async {
    final raw = await _storage.read(key: _historyKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      return CachedHistory.fromJson(
        Map<String, dynamic>.from(jsonDecode(raw) as Map),
      );
    } catch (_) {
      await clearHistory();
      return null;
    }
  }

  @override
  Future<void> writeHistory(CachedHistory history) =>
      _storage.write(key: _historyKey, value: jsonEncode(history.toJson()));

  @override
  Future<void> clearHistory() => _storage.delete(key: _historyKey);

  @override
  Future<void> clearSessionData() async {
    await _storage.delete(key: _tokenKey);
    await _storage.delete(key: _historyKey);
  }
}
