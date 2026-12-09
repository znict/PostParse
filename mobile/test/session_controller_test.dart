import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/core/api/api_client.dart';
import 'package:postparse/core/auth/session_controller.dart';

import 'test_support.dart';

class _BlockingGoogleGateway extends FakeGoogleGateway {
  final started = Completer<void>();
  final _finish = Completer<void>();

  void finish() => _finish.complete();

  @override
  Future<String?> attemptSilent() async {
    started.complete();
    await _finish.future;
    return null;
  }
}

void main() {
  test('a 401 attempts one silent reauthentication then signs out', () async {
    final store = MemoryLocalStore()..token = testJwt();
    final google = FakeGoogleGateway(silentToken: null);
    var usageCalls = 0;

    final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
    dio.httpClientAdapter = JsonAdapter((options) {
      if (options.path == '/api/auth/mobile') {
        return jsonBody({
          'data': {'valid': true, 'userId': 'user-test'},
        });
      }
      usageCalls += 1;
      return jsonBody({
        'error': {'code': 'UNAUTHENTICATED', 'message': 'Expired.'},
      }, status: 401);
    });

    late final SessionController session;
    final api = ApiClient(
      baseUri: Uri.parse('https://example.test'),
      dio: dio,
      onUnauthorized: () => session.attemptSilentReauth(),
    );
    session = SessionController(api, google, store);

    await session.restore();
    expect(session.status, SessionStatus.signedIn);
    expect(store.token, isNotNull);

    await expectLater(
      api.fetchUsage(),
      throwsA(
        isA<ApiFailure>().having(
          (error) => error.code,
          'code',
          ApiErrorCode.unauthenticated,
        ),
      ),
    );

    expect(google.silentCalls, 1);
    expect(usageCalls, 1);
    expect(session.status, SessionStatus.signedOut);
    expect(session.notice, contains('session expired'));
    expect(store.token, isNull);
  });

  test(
    'a stale validation failure cannot clear a session signed in meanwhile',
    () async {
      final staleToken = testJwt(id: 'user-stale');
      final freshToken = testJwt(id: 'user-fresh');
      final store = MemoryLocalStore()..token = staleToken;
      final google = _BlockingGoogleGateway();

      final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
      dio.httpClientAdapter = JsonAdapter((options) {
        if (options.path == '/api/auth/mobile/verify') {
          return jsonBody({
            'data': {
              'token': freshToken,
              'expiresAt': '2099-01-01T00:00:00.000Z',
              'user': {
                'id': 'user-fresh',
                'email': 'member@example.com',
                'name': 'Fresh Member',
              },
            },
          });
        }
        return jsonBody({
          'error': {'code': 'UNAUTHENTICATED', 'message': 'Expired.'},
        }, status: 401);
      });

      late final SessionController session;
      final api = ApiClient(
        baseUri: Uri.parse('https://example.test'),
        dio: dio,
        onUnauthorized: () => session.attemptSilentReauth(),
      );
      session = SessionController(api, google, store);

      // Cold start: the stored token fails validation and the interceptor
      // starts a silent reauth that stays in flight.
      final restoreDone = session.restore();
      await google.started.future;

      // A deep link arrives and completes sign-in with a fresh token.
      expect(await session.signInWithEmailToken('one-time-token'), isTrue);
      expect(session.status, SessionStatus.signedIn);
      expect(store.token, freshToken);

      // The stale silent attempt now fails; it must leave the new session alone.
      google.finish();
      await restoreDone;

      expect(session.status, SessionStatus.signedIn);
      expect(session.notice, isNull);
      expect(store.token, freshToken);
    },
  );
}
