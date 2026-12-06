import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/core/api/api_client.dart';
import 'package:postparse/core/auth/session_controller.dart';

import 'test_support.dart';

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
}
