import 'dart:async';

import 'package:flutter/foundation.dart';

import 'api/api_client.dart';
import 'api/models.dart';
import 'app_config.dart';
import 'auth/google_auth_service.dart';
import 'auth/session_controller.dart';
import 'storage/local_store.dart';
import '../features/paywall/data/purchase_service.dart';

class AppController extends ChangeNotifier {
  AppController({
    required this.api,
    required this.session,
    required this.store,
    required this.purchases,
  }) {
    session.addListener(_onSessionChanged);
    purchases.addListener(_onPurchasesChanged);
  }

  static AppController create({
    GoogleAuthGateway? google,
    LocalStore? store,
    PurchaseService? purchases,
  }) {
    final localStore = store ?? SecureLocalStore();
    late final SessionController session;
    final api = ApiClient(
      baseUri: AppConfig.apiBaseUri,
      onUnauthorized: () => session.attemptSilentReauth(),
    );
    session = SessionController(api, google ?? GoogleAuthService(), localStore);
    return AppController(
      api: api,
      session: session,
      store: localStore,
      purchases: purchases ?? PurchaseService(),
    );
  }

  final ApiClient api;
  final SessionController session;
  final LocalStore store;
  final PurchaseService purchases;

  UsageSummary? usage;
  List<Analysis> history = const [];
  bool historyLoading = false;
  bool historyFromCache = false;
  bool usageLoading = false;
  String? dashboardError;
  int historyPage = 1;
  int historyTotal = 0;
  bool _wasProEntitled = false;

  bool get hasMoreHistory => history.length < historyTotal;

  Future<void> initialize() async {
    await session.restore();
    if (session.signedIn) {
      await _afterSignIn();
    } else {
      await purchases.initialize();
    }
  }

  Future<bool> signIn() async {
    final signedIn = await session.signIn();
    if (signedIn) await _afterSignIn();
    return signedIn;
  }

  Future<void> requestEmailSignInLink(String email) {
    return session.requestEmailLink(email);
  }

  Future<bool> signInWithEmailToken(String token) async {
    final signedIn = await session.signInWithEmailToken(token);
    if (signedIn) await _afterSignIn();
    return signedIn;
  }

  Future<void> signOut() async {
    await purchases.signOut();
    await session.signOut();
    _clearDashboard();
    notifyListeners();
  }

  Future<void> _afterSignIn() async {
    final userId = session.user?.id;
    if (userId == null) return;
    await purchases.initialize();
    unawaited(purchases.identify(userId));
    await refreshDashboard();
  }

  Future<void> refreshDashboard() async {
    await Future.wait([refreshUsage(), refreshHistory()]);
  }

  Future<void> refreshUsage() async {
    if (!session.signedIn || usageLoading) return;
    usageLoading = true;
    notifyListeners();
    try {
      usage = await api.fetchUsage();
      if (dashboardError == 'usage') dashboardError = null;
    } on ApiFailure catch (error) {
      if (error.isAuthentication) return;
      if (!error.isNetwork) dashboardError = error.message;
    } finally {
      usageLoading = false;
      notifyListeners();
    }
  }

  Future<void> refreshHistory() async {
    if (!session.signedIn || historyLoading) return;
    historyLoading = true;
    historyFromCache = false;
    notifyListeners();
    try {
      final page = await api.fetchHistory(page: 1);
      history = page.items;
      historyPage = page.page;
      historyTotal = page.total;
      dashboardError = null;
      await store
          .writeHistory(
            CachedHistory(
              savedAt: DateTime.now(),
              items: page.items.take(10).toList(),
            ),
          )
          .catchError((_) {});
    } on ApiFailure catch (error) {
      if (!error.isNetwork) {
        dashboardError = error.message;
      } else {
        final cached = await store.readHistory().catchError((_) => null);
        if (cached != null && cached.items.isNotEmpty) {
          history = cached.items;
          historyPage = 1;
          historyTotal = cached.items.length;
          historyFromCache = true;
          dashboardError = 'You are offline. Showing your last saved history.';
        } else {
          dashboardError = error.message;
        }
      }
    } finally {
      historyLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadMoreHistory() async {
    if (!session.signedIn || historyLoading || !hasMoreHistory) return;
    historyLoading = true;
    notifyListeners();
    try {
      final page = await api.fetchHistory(page: historyPage + 1);
      final known = history.map((item) => item.id).toSet();
      history = [
        ...history,
        ...page.items.where((item) => !known.contains(item.id)),
      ];
      historyPage = page.page;
      historyTotal = page.total;
      dashboardError = null;
    } on ApiFailure catch (error) {
      if (!error.isAuthentication) dashboardError = error.message;
    } finally {
      historyLoading = false;
      notifyListeners();
    }
  }

  Future<Analysis> analyze({
    required Uint8List bytes,
    required String filename,
    required String mimeType,
    void Function(int sent, int total)? onUploadProgress,
  }) async {
    final result = await api.analyzeDocument(
      bytes: bytes,
      filename: filename,
      mimeType: mimeType,
      onProgress: onUploadProgress,
    );
    history = [result, ...history.where((item) => item.id != result.id)];
    historyTotal += 1;
    notifyListeners();
    unawaited(refreshUsage());
    return result;
  }

  Future<UsageSummary?> refreshUsageAfterPurchase() async {
    for (var attempt = 0; attempt < 6; attempt += 1) {
      try {
        usage = await api.fetchUsage();
        notifyListeners();
        if (usage?.plan == SubscriptionPlan.pro) return usage;
      } on ApiFailure {
        // RevenueCat's webhook and the API may briefly disagree.
      }
      await Future<void>.delayed(const Duration(milliseconds: 1500));
    }
    return usage;
  }

  void _onSessionChanged() {
    if (!session.signedIn) _clearDashboard();
    notifyListeners();
  }

  void _onPurchasesChanged() {
    final entitled = purchases.proActive;
    if (entitled && !_wasProEntitled) {
      unawaited(refreshUsageAfterPurchase());
    }
    _wasProEntitled = entitled;
    notifyListeners();
  }

  void _clearDashboard() {
    _wasProEntitled = false;
    usage = null;
    history = const [];
    historyLoading = false;
    historyFromCache = false;
    usageLoading = false;
    dashboardError = null;
    historyPage = 1;
    historyTotal = 0;
  }

  @override
  void dispose() {
    session.removeListener(_onSessionChanged);
    purchases.removeListener(_onPurchasesChanged);
    super.dispose();
  }
}
