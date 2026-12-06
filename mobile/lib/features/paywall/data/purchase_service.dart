import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:purchases_flutter/purchases_flutter.dart';

import '../../../core/app_config.dart';

enum PurchaseDisposition {
  purchased,
  restored,
  cancelled,
  pending,
  unavailable,
  failed,
}

class PurchaseActionResult {
  const PurchaseActionResult(
    this.disposition, {
    this.message,
    this.isPro = false,
  });

  final PurchaseDisposition disposition;
  final String? message;
  final bool isPro;
}

class PurchaseService extends ChangeNotifier {
  PurchaseService({String? apiKey})
    : _apiKey = apiKey ?? AppConfig.revenueCatKey;

  final String _apiKey;
  bool _initialized = false;
  bool _identified = false;
  CustomerInfo? _customerInfo;
  Offerings? _offerings;
  String? _lastError;

  bool get configured => _apiKey.isNotEmpty;
  bool get proActive =>
      _customerInfo?.entitlements.active.containsKey(
        AppConfig.revenueCatEntitlementId,
      ) ??
      false;
  String? get lastError => _lastError;
  String? get monthlyPrice {
    final product = _monthlyPackage?.storeProduct;
    return product?.priceString;
  }

  Package? get _monthlyPackage {
    final offering = _offerings?.current;
    if (offering == null) return null;
    for (final package in offering.availablePackages) {
      if (package.packageType == PackageType.monthly) return package;
    }
    return null;
  }

  Future<void> initialize() async {
    if (!configured || _initialized) return;
    try {
      await Purchases.configure(PurchasesConfiguration(_apiKey));
      Purchases.addCustomerInfoUpdateListener(_onCustomerInfo);
      _initialized = true;
    } catch (_) {
      _lastError = 'Purchases are temporarily unavailable.';
      notifyListeners();
    }
  }

  Future<void> identify(String userId) async {
    if (!_initialized) await initialize();
    if (!_initialized || userId.isEmpty) return;
    try {
      final result = await Purchases.logIn(userId);
      _identified = true;
      _customerInfo = result.customerInfo;
      await refreshOfferings();
      _lastError = null;
    } catch (_) {
      _lastError = 'We could not connect your subscription account.';
    }
    notifyListeners();
  }

  Future<void> signOut() async {
    if (!_initialized || !_identified) return;
    try {
      await Purchases.logOut();
      _customerInfo = null;
      _offerings = null;
      _identified = false;
    } catch (_) {
      // The local app session still signs out.
    }
    notifyListeners();
  }

  Future<void> refreshOfferings() async {
    if (!_initialized) return;
    try {
      _offerings = await Purchases.getOfferings();
      _lastError = null;
    } catch (_) {
      _lastError = 'Plans could not be loaded. Check your connection.';
    }
    notifyListeners();
  }

  Future<PurchaseActionResult> purchasePro() async {
    if (!configured) {
      return const PurchaseActionResult(
        PurchaseDisposition.unavailable,
        message: 'Purchases are not configured in this build.',
      );
    }
    if (!_initialized) await initialize();
    final package = _monthlyPackage;
    if (!_initialized || package == null) {
      return const PurchaseActionResult(
        PurchaseDisposition.unavailable,
        message: 'The Pro plan is not available right now. Try again later.',
      );
    }

    try {
      final result = await Purchases.purchase(PurchaseParams.package(package));
      _customerInfo = result.customerInfo;
      notifyListeners();
      return PurchaseActionResult(
        PurchaseDisposition.purchased,
        isPro: proActive,
        message: proActive ? null : 'Your purchase is pending confirmation.',
      );
    } on PlatformException catch (error) {
      if (PurchasesErrorHelper.getErrorCode(error) ==
          PurchasesErrorCode.purchaseCancelledError) {
        return const PurchaseActionResult(PurchaseDisposition.cancelled);
      }
      return PurchaseActionResult(
        PurchaseDisposition.failed,
        message: 'The purchase did not complete. No charge was made.',
      );
    } catch (_) {
      return const PurchaseActionResult(
        PurchaseDisposition.failed,
        message: 'The purchase did not complete. No charge was made.',
      );
    }
  }

  Future<PurchaseActionResult> restorePro() async {
    if (!_initialized) await initialize();
    if (!_initialized) {
      return const PurchaseActionResult(
        PurchaseDisposition.unavailable,
        message: 'Purchases are not configured in this build.',
      );
    }
    try {
      _customerInfo = await Purchases.restorePurchases();
      notifyListeners();
      return PurchaseActionResult(
        PurchaseDisposition.restored,
        isPro: proActive,
        message: proActive ? null : 'No active Pro purchase was found.',
      );
    } catch (_) {
      return const PurchaseActionResult(
        PurchaseDisposition.failed,
        message: 'Purchases could not be restored. Try again.',
      );
    }
  }

  void _onCustomerInfo(CustomerInfo info) {
    _customerInfo = info;
    notifyListeners();
  }

  @override
  void dispose() {
    if (_initialized) {
      Purchases.removeCustomerInfoUpdateListener(_onCustomerInfo);
    }
    super.dispose();
  }
}
