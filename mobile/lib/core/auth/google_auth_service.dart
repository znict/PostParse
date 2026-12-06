import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';

import '../app_config.dart';

class GoogleSignInUnavailable implements Exception {
  const GoogleSignInUnavailable(this.message);

  final String message;
}

abstract interface class GoogleAuthGateway {
  bool get configured;
  Future<String?> authenticate();
  Future<String?> attemptSilent();
  Future<void> signOut();
}

class GoogleAuthService implements GoogleAuthGateway {
  GoogleAuthService({GoogleSignIn? client})
    : _client = client ?? GoogleSignIn.instance;

  final GoogleSignIn _client;
  bool _initialized = false;

  @override
  bool get configured => AppConfig.googleServerClientId.isNotEmpty;

  Future<void> _initialize() async {
    if (_initialized) return;
    if (!configured) {
      throw const GoogleSignInUnavailable(
        'Google sign-in is not configured in this build.',
      );
    }

    await _client.initialize(
      clientId: defaultTargetPlatform == TargetPlatform.iOS
          ? AppConfig.googleIosClientId
          : null,
      serverClientId: AppConfig.googleServerClientId,
    );
    _initialized = true;
  }

  @override
  Future<String?> authenticate() async {
    await _initialize();
    final account = await _client.authenticate();
    final idToken = account.authentication.idToken;
    if (idToken == null || idToken.isEmpty) {
      throw const GoogleSignInUnavailable(
        'Google did not return an ID token. Check the OAuth client setup.',
      );
    }
    return idToken;
  }

  @override
  Future<String?> attemptSilent() async {
    await _initialize();
    final attempt = _client.attemptLightweightAuthentication();
    if (attempt == null) return null;
    final account = await attempt;
    return account?.authentication.idToken;
  }

  @override
  Future<void> signOut() async {
    if (!_initialized) return;
    await _client.signOut();
  }
}
