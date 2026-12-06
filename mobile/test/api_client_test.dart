import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:postparse/core/api/api_client.dart';

import 'test_support.dart';

void main() {
  test('maps the error envelope into a typed quota failure', () async {
    final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
    dio.httpClientAdapter = JsonAdapter(
      (_) => jsonBody({
        'error': {
          'code': 'QUOTA_EXCEEDED',
          'message': 'You have used all 3 free analyses this month.',
        },
      }, status: 402),
    );
    final client = ApiClient(
      baseUri: Uri.parse('https://example.test'),
      dio: dio,
    );

    await expectLater(
      client.fetchUsage(),
      throwsA(
        isA<ApiFailure>()
            .having((error) => error.code, 'code', ApiErrorCode.quotaExceeded)
            .having((error) => error.isQuotaExceeded, 'isQuotaExceeded', isTrue)
            .having((error) => error.statusCode, 'status', 402),
      ),
    );
  });

  test('rejects a success response without a data envelope', () async {
    final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
    dio.httpClientAdapter = JsonAdapter((_) => jsonBody({'data': <String>[]}));
    final client = ApiClient(
      baseUri: Uri.parse('https://example.test'),
      dio: dio,
    );

    await expectLater(
      client.fetchUsage(),
      throwsA(
        isA<ApiFailure>().having(
          (error) => error.code,
          'code',
          ApiErrorCode.invalidResponse,
        ),
      ),
    );
  });

  test('retries idempotent GETs on server errors', () async {
    var calls = 0;
    final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
    dio.httpClientAdapter = JsonAdapter((_) {
      calls += 1;
      if (calls == 1) {
        return jsonBody({
          'error': {'code': 'ANALYSIS_FAILED', 'message': 'Try again.'},
        }, status: 503);
      }
      return jsonBody({
        'data': {
          'count': 0,
          'limit': 3,
          'plan': 'free',
          'period': '2026-11',
          'quotaExceeded': false,
          'unlimited': false,
        },
      });
    });
    final client = ApiClient(
      baseUri: Uri.parse('https://example.test'),
      dio: dio,
    );

    final usage = await client.fetchUsage();
    expect(usage.limit, 3);
    expect(calls, 2);
  });

  test('does not retry analyze on server errors', () async {
    var calls = 0;
    final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
    dio.httpClientAdapter = JsonAdapter((_) {
      calls += 1;
      return jsonBody({
        'error': {
          'code': 'ANALYSIS_FAILED',
          'message': 'We could not analyze this document.',
        },
      }, status: 503);
    });
    final client = ApiClient(
      baseUri: Uri.parse('https://example.test'),
      dio: dio,
    );

    await expectLater(
      client.analyzeDocument(
        bytes: Uint8List.fromList([1, 2, 3]),
        filename: 'test.jpg',
        mimeType: 'image/jpeg',
      ),
      throwsA(
        isA<ApiFailure>().having(
          (error) => error.code,
          'code',
          ApiErrorCode.analysisFailed,
        ),
      ),
    );
    expect(calls, 1);
  });

  test(
    'performs one reauthentication attempt on 401 before retrying',
    () async {
      var calls = 0;
      var reauthCalls = 0;
      late final ApiClient client;
      final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
      dio.httpClientAdapter = JsonAdapter((_) {
        calls += 1;
        if (calls == 1) {
          return jsonBody({
            'error': {'code': 'UNAUTHENTICATED', 'message': 'Expired.'},
          }, status: 401);
        }
        return jsonBody({
          'data': {
            'count': 2,
            'limit': 3,
            'plan': 'free',
            'period': '2026-11',
            'quotaExceeded': false,
            'unlimited': false,
          },
        });
      });
      client = ApiClient(
        baseUri: Uri.parse('https://example.test'),
        dio: dio,
        onUnauthorized: () async {
          reauthCalls += 1;
          client.setAccessToken('new-token');
          return true;
        },
      );

      final usage = await client.fetchUsage();
      expect(usage.count, 2);
      expect(calls, 2);
      expect(reauthCalls, 1);
    },
  );
}
