import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import '../app_config.dart';
import '../storage/local_store.dart';
import 'google_auth_service.dart';

enum SessionStatus { restoring, signedOut, signedIn }

class SessionController extends ChangeNotifier {
  SessionController(
    this._api,
    this._google,
    this._store, {
    UserProfile? initialUser,
  }) : _user = initialUser;

  final ApiClient _api;
  final GoogleAuthGateway _google;
  final LocalStore _store;

  SessionStatus _status = SessionStatus.restoring;
  UserProfile? _user;
  String? _notice;
  bool _busy = false;
  Future<bool>? _silentAttempt;
  /// Token currently backing the session. Async cleanups compare against it
  /// so a stale validation/reauth failure cannot clear a newer session (for
  /// example one established by a deep-link sign-in during cold start).
  String? _token;

  SessionStatus get status => _status;
  UserProfile? get user => _user;
  String? get notice => _notice;
  bool get busy => _busy;
  bool get signedIn => _status == SessionStatus.signedIn;
  bool get googleConfigured => _google.configured;

  Future<void> restore() async {
    _status = SessionStatus.restoring;
    notifyListeners();

    String? token;
    try {
      token = await _store.readAuthToken();
    } catch (_) {
      token = null;
    }
    if (token == null || token.isEmpty) {
      _status = SessionStatus.signedOut;
      notifyListeners();
      return;
    }

    final claims = AppConfig.userFromToken(token);
    if (claims == null) {
      await _store.clearSessionData().catchError((_) {});
      _api.setAccessToken(null);
      _status = SessionStatus.signedOut;
      notifyListeners();
      return;
    }

    _api.setAccessToken(token);
    _token = token;
    _user = UserProfile(id: claims.id, email: claims.email, name: claims.name);
    _status = SessionStatus.signedIn;
    notifyListeners();

    try {
      await _api.validateSession();
    } on ApiFailure catch (error) {
      if (error.isAuthentication && _token == token) {
        await _clearSession(
          notice: 'Your session expired. Sign in again to continue.',
        );
      }
    }
  }

  Future<bool> signIn() async {
    if (_busy) return false;
    _busy = true;
    _notice = null;
    notifyListeners();

    try {
      final idToken = await _google.authenticate();
      if (idToken == null) return false;
      final session = await _api.exchangeGoogleToken(idToken);
      await _store.writeAuthToken(session.token);
      _applySession(session);
      return true;
    } on GoogleSignInException catch (error) {
      // Play services reports an unregistered package/signing key as a plain
      // "canceled", so keep this log line for diagnosing setup failures.
      debugPrint('GoogleSignInException ${error.code}: ${error.description}');
      if (error.code != GoogleSignInExceptionCode.canceled &&
          error.code != GoogleSignInExceptionCode.interrupted &&
          error.code != GoogleSignInExceptionCode.uiUnavailable) {
        _notice = 'Google sign-in could not start. Check your connection.';
      }
      return false;
    } on GoogleSignInUnavailable catch (error) {
      debugPrint('GoogleSignInUnavailable: ${error.message}');
      _notice = error.message;
      return false;
    } on ApiFailure catch (error) {
      _notice = error.isNetwork
          ? 'You appear to be offline. Sign in needs a connection.'
          : error.message;
      return false;
    } finally {
      _busy = false;
      notifyListeners();
    }
  }

  /// Exchanges a one-time email magic-link token for a session.
  /// Rethrows [ApiFailure] so the link-handoff screen can distinguish
  /// an expired/reused link from an offline error.
  Future<bool> signInWithEmailToken(String token) async {
    if (_busy) return false;
    _busy = true;
    _notice = null;
    notifyListeners();

    try {
      final session = await _api.verifyEmailToken(token);
      await _store.writeAuthToken(session.token);
      _applySession(session);
      return true;
    } finally {
      _busy = false;
      notifyListeners();
    }
  }

  Future<void> requestEmailLink(String email) {
    return _api.requestEmailLink(email);
  }

  Future<bool> attemptSilentReauth() {
    return _silentAttempt ??= () async {
      final tokenAtStart = _token;
      var success = false;
      try {
        if (!_google.configured) return false;
        final idToken = await _google.attemptSilent();
        if (idToken == null) return false;

        final session = await _api.exchangeGoogleToken(idToken);
        await _store.writeAuthToken(session.token);
        _applySession(session);
        success = true;
        return true;
      } catch (_) {
        return false;
      } finally {
        _silentAttempt = null;
        if (!success && _token == tokenAtStart) {
          await _clearSession(
            notice: 'Your session expired. Sign in again to continue.',
          );
        }
      }
    }();
  }

  Future<void> signOut() async {
    _busy = true;
    notifyListeners();
    try {
      await _google.signOut();
    } catch (_) {
      // Local session removal must still complete.
    } finally {
      await _store.clearSessionData().catchError((_) {});
      _api.setAccessToken(null);
      _token = null;
      _user = null;
      _notice = null;
      _status = SessionStatus.signedOut;
      _busy = false;
      notifyListeners();
    }
  }

  void _applySession(AuthSession session) {
    _api.setAccessToken(session.token);
    _token = session.token;
    _user = session.user;
    _notice = null;
    _status = SessionStatus.signedIn;
    notifyListeners();
  }

  Future<void> _clearSession({String? notice}) async {
    await _store.clearSessionData().catchError((_) {});
    _api.setAccessToken(null);
    _token = null;
    _user = null;
    _notice = notice;
    _status = SessionStatus.signedOut;
    notifyListeners();
  }
}
