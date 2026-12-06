import 'dart:async';
import 'dart:typed_data';

import 'package:dio/dio.dart';

import 'models.dart';

enum ApiErrorCode {
  unauthenticated,
  invalidToken,
  quotaExceeded,
  rateLimited,
  fileTooLarge,
  unsupportedMedia,
  analysisFailed,
  stripeError,
  network,
  invalidResponse,
  unknown,
}

class ApiFailure implements Exception {
  const ApiFailure({
    required this.code,
    required this.message,
    this.statusCode,
    this.requestId,
  });

  final ApiErrorCode code;
  final String message;
  final int? statusCode;
  final String? requestId;

  bool get isQuotaExceeded => code == ApiErrorCode.quotaExceeded;
  bool get isAuthentication => code == ApiErrorCode.unauthenticated;
  bool get isInvalidToken => code == ApiErrorCode.invalidToken;
  bool get isNetwork => code == ApiErrorCode.network;

  @override
  String toString() => 'ApiFailure(${code.name}, $message)';
}

class ApiClient {
  ApiClient({required Uri baseUri, this.onUnauthorized, Dio? dio})
    : _dio =
          dio ??
          Dio(
            BaseOptions(
              baseUrl: baseUri.toString(),
              connectTimeout: const Duration(seconds: 15),
              sendTimeout: const Duration(seconds: 120),
              receiveTimeout: const Duration(seconds: 120),
              headers: const {'accept': 'application/json'},
            ),
          ) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          final token = _accessToken;
          if (token != null && !_skipsAuthRetry(options)) {
            options.headers['authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) async {
          if (!_shouldAttemptReauth(error)) {
            handler.next(error);
            return;
          }

          final refreshed = await _attemptReauth();
          if (!refreshed) {
            handler.next(error);
            return;
          }

          final request = error.requestOptions;
          request.extra[_retriedKey] = true;
          request.headers['authorization'] = 'Bearer $_accessToken';
          try {
            handler.resolve(await _dio.fetch<dynamic>(request));
          } on DioException catch (retryError) {
            handler.next(retryError);
          }
        },
      ),
    );
  }

  static const String _retriedKey = 'postparse_auth_retried';
  static const String _skipReauthKey = 'postparse_skip_reauth';

  final Dio _dio;
  final Future<bool> Function()? onUnauthorized;

  String? _accessToken;
  Future<bool>? _reauthAttempt;

  void setAccessToken(String? value) => _accessToken = value;

  Future<AuthSession> exchangeGoogleToken(String idToken) async {
    return _mapErrors(() async {
      final data = await _dataMap(
        await _dio.post<dynamic>(
          '/api/auth/mobile',
          data: {'idToken': idToken},
          options: Options(extra: {_skipReauthKey: true}),
        ),
      );
      return AuthSession.fromJson(data);
    });
  }

  Future<void> requestEmailLink(String email) async {
    await _mapErrors(() async {
      await _dio.post<dynamic>(
        '/api/auth/mobile/email-link',
        data: {'email': email},
        options: Options(extra: {_skipReauthKey: true}),
      );
    });
  }

  Future<AuthSession> verifyEmailToken(String token) async {
    return _mapErrors(() async {
      final data = await _dataMap(
        await _dio.post<dynamic>(
          '/api/auth/mobile/verify',
          data: {'token': token},
          options: Options(extra: {_skipReauthKey: true}),
        ),
      );
      return AuthSession.fromJson(data);
    });
  }

  Future<void> validateSession() async {
    await _mapErrors(() async {
      await _dataMap(await _get('/api/auth/mobile'));
    });
  }

  Future<UsageSummary> fetchUsage() async {
    return _mapErrors(() async {
      return UsageSummary.fromJson(await _dataMap(await _get('/api/usage')));
    });
  }

  Future<HistoryPage> fetchHistory({int page = 1, int limit = 10}) async {
    return _mapErrors(() async {
      return HistoryPage.fromJson(
        await _dataMap(
          await _get(
            '/api/history',
            queryParameters: {'page': page, 'limit': limit},
          ),
        ),
      );
    });
  }

  Future<Analysis> fetchAnalysis(String id) async {
    return _mapErrors(() async {
      return Analysis.fromJson(await _dataMap(await _get('/api/analysis/$id')));
    });
  }

  Future<Uint8List> fetchDocumentBytes(String id) async {
    return _mapErrors(() async {
      final response = await _get(
        '/api/documents/$id',
        responseType: ResponseType.bytes,
      );
      final data = response.data;
      if (data is List<int>) return Uint8List.fromList(data);
      throw const ApiFailure(
        code: ApiErrorCode.invalidResponse,
        message: 'The original document could not be displayed.',
      );
    });
  }

  Future<Analysis> analyzeDocument({
    required Uint8List bytes,
    required String filename,
    required String mimeType,
    void Function(int sent, int total)? onProgress,
  }) async {
    return _mapErrors(() async {
      final form = FormData.fromMap({
        'file': MultipartFile.fromBytes(
          bytes,
          filename: filename,
          contentType: DioMediaType.parse(mimeType),
        ),
      });

      final response = await _dio.post<dynamic>(
        '/api/analyze',
        data: form,
        onSendProgress: onProgress,
      );
      return Analysis.fromJson(await _dataMap(response));
    });
  }

  Future<T> _mapErrors<T>(Future<T> Function() action) async {
    try {
      return await action();
    } on ApiFailure {
      rethrow;
    } on DioException catch (error) {
      throw apiFailureFromDio(error);
    } on FormatException {
      throw const ApiFailure(
        code: ApiErrorCode.invalidResponse,
        message: 'The server returned an unexpected response.',
      );
    }
  }

  Future<Response<dynamic>> _get(
    String path, {
    Map<String, dynamic>? queryParameters,
    ResponseType responseType = ResponseType.json,
  }) async {
    for (var attempt = 0; ; attempt += 1) {
      try {
        return await _dio.get<dynamic>(
          path,
          queryParameters: queryParameters,
          options: Options(responseType: responseType),
        );
      } on DioException catch (error) {
        if (attempt >= 2 || !_isRetryableGet(error)) rethrow;
        await Future<void>.delayed(
          Duration(milliseconds: 350 * (1 << attempt)),
        );
      }
    }
  }

  Future<bool> _attemptReauth() {
    final callback = onUnauthorized;
    if (callback == null) return Future<bool>.value(false);
    return _reauthAttempt ??= () async {
      try {
        return await callback();
      } finally {
        _reauthAttempt = null;
      }
    }();
  }

  bool _shouldAttemptReauth(DioException error) {
    return error.response?.statusCode == 401 &&
        !(error.requestOptions.extra[_retriedKey] == true) &&
        !_skipsAuthRetry(error.requestOptions);
  }

  bool _skipsAuthRetry(RequestOptions options) =>
      options.extra[_skipReauthKey] == true ||
      (options.path.endsWith('/api/auth/mobile') &&
          options.method.toUpperCase() == 'POST');

  bool _isRetryableGet(DioException error) {
    if (error.requestOptions.method.toUpperCase() != 'GET') return false;
    if (_skipsAuthRetry(error.requestOptions)) return false;
    final status = error.response?.statusCode;
    return status == null || status >= 500;
  }

  Future<Map<String, dynamic>> _dataMap(Response<dynamic> response) async {
    final body = response.data;
    if (body is Map && body['data'] is Map) {
      return Map<String, dynamic>.from(body['data'] as Map);
    }
    throw const ApiFailure(
      code: ApiErrorCode.invalidResponse,
      message: 'The server returned an unexpected response.',
    );
  }
}

ApiFailure apiFailureFromDio(DioException error) {
  final response = error.response;
  final body = response?.data;
  final requestId = body is Map
      ? (body['error'] is Map
            ? (body['error'] as Map)['requestId'] as String?
            : null)
      : null;

  if (body is Map && body['error'] is Map) {
    final server = body['error'] as Map;
    return ApiFailure(
      code: _codeFromServer(server['code']),
      message: server['message'] is String
          ? server['message'] as String
          : 'The request could not be completed.',
      statusCode: response?.statusCode,
      requestId: requestId,
    );
  }

  if (error.type == DioExceptionType.connectionTimeout ||
      error.type == DioExceptionType.sendTimeout ||
      error.type == DioExceptionType.receiveTimeout ||
      error.type == DioExceptionType.connectionError) {
    return const ApiFailure(
      code: ApiErrorCode.network,
      message: 'You appear to be offline. Check your connection and try again.',
    );
  }

  final status = response?.statusCode;
  if (status == 401) {
    return const ApiFailure(
      code: ApiErrorCode.unauthenticated,
      message: 'Your session expired. Sign in again to continue.',
      statusCode: 401,
    );
  }
  if (status == 402) {
    return const ApiFailure(
      code: ApiErrorCode.quotaExceeded,
      message: 'You have used all 3 free analyses this month.',
      statusCode: 402,
    );
  }
  if (status == 413) {
    return const ApiFailure(
      code: ApiErrorCode.fileTooLarge,
      message: 'Choose a photo smaller than 10 MB.',
      statusCode: 413,
    );
  }
  if (status == 415) {
    return const ApiFailure(
      code: ApiErrorCode.unsupportedMedia,
      message: 'Choose a JPG, PNG, HEIC, or PDF file.',
      statusCode: 415,
    );
  }
  if (status == 429) {
    return const ApiFailure(
      code: ApiErrorCode.rateLimited,
      message: 'Too many requests. Please wait a few minutes and try again.',
      statusCode: 429,
    );
  }

  return ApiFailure(
    code: response == null ? ApiErrorCode.network : ApiErrorCode.unknown,
    message: response == null
        ? 'The server could not be reached. Try again.'
        : 'The request could not be completed. Try again.',
    statusCode: response?.statusCode,
  );
}

ApiErrorCode _codeFromServer(Object? value) {
  return switch (value) {
    'UNAUTHENTICATED' => ApiErrorCode.unauthenticated,
    'INVALID_TOKEN' => ApiErrorCode.invalidToken,
    'QUOTA_EXCEEDED' => ApiErrorCode.quotaExceeded,
    'RATE_LIMITED' => ApiErrorCode.rateLimited,
    'FILE_TOO_LARGE' => ApiErrorCode.fileTooLarge,
    'UNSUPPORTED_MEDIA' => ApiErrorCode.unsupportedMedia,
    'ANALYSIS_FAILED' => ApiErrorCode.analysisFailed,
    'STRIPE_ERROR' => ApiErrorCode.stripeError,
    _ => ApiErrorCode.unknown,
  };
}
