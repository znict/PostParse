import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:postparse/core/api/api_client.dart';
import 'package:postparse/core/api/models.dart';
import 'package:postparse/core/app_controller.dart';
import 'package:postparse/core/auth/google_auth_service.dart';
import 'package:postparse/core/auth/session_controller.dart';
import 'package:postparse/core/storage/local_store.dart';
import 'package:postparse/features/paywall/data/purchase_service.dart';

String testJwt({
  String id = 'user-test',
  String email = 'member@example.com',
  String? name = 'Test Member',
}) {
  final header = base64Url.encode(utf8.encode('{"alg":"none","typ":"JWT"}'));
  final payload = base64Url.encode(
    utf8.encode(jsonEncode({'sub': id, 'email': email, 'name': name})),
  );
  return '$header.$payload.signature';
}

class MemoryLocalStore implements LocalStore {
  String? token;
  CachedHistory? history;

  @override
  Future<String?> readAuthToken() async => token;

  @override
  Future<void> writeAuthToken(String value) async => token = value;

  @override
  Future<void> clearAuthToken() async => token = null;

  @override
  Future<CachedHistory?> readHistory() async => history;

  @override
  Future<void> writeHistory(CachedHistory value) async => history = value;

  @override
  Future<void> clearHistory() async => history = null;

  @override
  Future<void> clearSessionData() async {
    token = null;
    history = null;
  }
}

class FakeGoogleGateway implements GoogleAuthGateway {
  FakeGoogleGateway({this.configured = true, this.silentToken});

  @override
  final bool configured;

  String? silentToken;
  int silentCalls = 0;

  @override
  Future<String?> authenticate() async => null;

  @override
  Future<String?> attemptSilent() async {
    silentCalls += 1;
    return silentToken;
  }

  @override
  Future<void> signOut() async {}
}

class JsonAdapter implements HttpClientAdapter {
  JsonAdapter(this.handler);

  final ResponseBody Function(RequestOptions options) handler;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async => handler(options);

  @override
  void close({bool force = false}) {}
}

ResponseBody jsonBody(Object body, {int status = 200}) =>
    ResponseBody.fromString(
      jsonEncode(body),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );

UsageSummary sampleUsage({
  int count = 1,
  SubscriptionPlan plan = SubscriptionPlan.free,
}) => UsageSummary(
  count: count,
  limit: 3,
  plan: plan,
  period: '2026-11',
  quotaExceeded: plan == SubscriptionPlan.free && count >= 3,
  unlimited: plan == SubscriptionPlan.pro,
);

Analysis sampleAnalysis({String id = 'analysis-1'}) => Analysis(
  id: id,
  documentId: 'document-$id',
  documentType: DocumentType.medicalBill,
  summary: const AnalysisSummary(
    title: 'Explanation of benefits',
    explanation: 'Your insurer processed the visit and applied a denial code to part of the claim.',
    source: 'Claim denied: CO-45',
    amountCents: 12550,
    confidence: Confidence.high,
    codes: [
      CodeReference(
        code: 'CO-45',
        source: 'Claim denied: CO-45',
        reference: CodeLookup(
          title: 'Charge exceeds fee schedule',
          explanation: 'The provider charged more than the plan allows for this service.',
          sourceUrl: 'https://www.cms.gov/',
          verificationHint: 'Confirm the code on your insurer statement.',
        ),
      ),
    ],
  ),
  deadlines: const [
    AnalysisDeadline(
      label: 'Appeal deadline',
      date: '2026-12-15',
      daysLeft: 18,
      derivation: 'Notice dated 11/02/2026 + 30 days',
      source: 'You may appeal within 30 days of this notice.',
    ),
  ],
  actions: const [
    AnalysisAction(
      step: 'Call your insurer',
      howTo: 'Ask why CO-45 was applied and request a review.',
      urgency: Urgency.soon,
    ),
  ],
  replies: const [
    AnalysisReply(
      scenario: 'Ask for a coding review',
      draftText: 'Hello, I am requesting a review of claim denial code CO-45. Please explain the allowed amount.',
    ),
  ],
  model: 'test-model',
  inputTokens: 100,
  outputTokens: 200,
  createdAt: '2026-11-25T15:30:00.000Z',
);

Future<AppController> buildTestController({
  bool signedIn = true,
  UsageSummary? usage,
  List<Analysis> history = const [],
  MemoryLocalStore? store,
  FakeGoogleGateway? google,
}) async {
  final localStore = store ?? MemoryLocalStore();
  if (signedIn) localStore.token = testJwt();

  final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
  dio.httpClientAdapter = JsonAdapter((options) {
    if (options.path == '/api/auth/mobile') {
      return jsonBody({
        'data': {'valid': true, 'userId': 'user-test'},
      });
    }
    return jsonBody({
      'error': {'code': 'ANALYSIS_FAILED', 'message': 'Not available in test.'},
    }, status: 404);
  });

  late final SessionController session;
  final api = ApiClient(
    baseUri: Uri.parse('https://example.test'),
    dio: dio,
    onUnauthorized: () => session.attemptSilentReauth(),
  );
  session = SessionController(api, google ?? FakeGoogleGateway(), localStore);
  final controller = AppController(
    api: api,
    session: session,
    store: localStore,
    purchases: PurchaseService(apiKey: ''),
  );

  if (signedIn) {
    await session.restore();
    controller.usage = usage ?? sampleUsage();
    controller.history = history;
    controller.historyTotal = history.length;
  }
  return controller;
}
