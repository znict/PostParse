import 'package:flutter/material.dart';

import '../../../core/api/models.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../core/widgets/app_scale_in.dart';
import '../../../core/widgets/app_stagger.dart';
import '../../../shared/widgets/page_content.dart';
import '../data/purchase_service.dart';

class PaywallScreen extends StatefulWidget {
  const PaywallScreen({super.key, required this.controller});

  final AppController controller;

  @override
  State<PaywallScreen> createState() => _PaywallScreenState();
}

class _PaywallScreenState extends State<PaywallScreen> {
  late final Listenable _listenable;
  bool _busy = false;
  String? _notice;

  @override
  void initState() {
    super.initState();
    _listenable = Listenable.merge([
      widget.controller,
      widget.controller.purchases,
    ]);
    if (widget.controller.purchases.configured &&
        widget.controller.purchases.monthlyPrice == null) {
      widget.controller.purchases.refreshOfferings();
    }
  }

  Future<void> _purchase() async {
    setState(() {
      _busy = true;
      _notice = null;
    });
    final result = await widget.controller.purchases.purchasePro();
    if (!mounted) return;

    switch (result.disposition) {
      case PurchaseDisposition.purchased:
      case PurchaseDisposition.restored:
        if (result.isPro) {
          await widget.controller.refreshUsageAfterPurchase();
          if (!mounted) return;
          setState(() {
            _notice = widget.controller.usage?.plan == SubscriptionPlan.pro
                ? 'Pro is active. You now have unlimited analyses.'
                : 'Purchase complete. Pro may take a moment to appear while the app store and PostParse sync.';
          });
        } else {
          setState(() => _notice = result.message);
        }
      case PurchaseDisposition.cancelled:
        break;
      case PurchaseDisposition.pending:
      case PurchaseDisposition.unavailable:
      case PurchaseDisposition.failed:
        setState(() => _notice = result.message);
    }

    if (mounted) setState(() => _busy = false);
  }

  Future<void> _restore() async {
    setState(() {
      _busy = true;
      _notice = null;
    });
    final result = await widget.controller.purchases.restorePro();
    if (!mounted) return;

    if (result.isPro) {
      await widget.controller.refreshUsageAfterPurchase();
      if (!mounted) return;
      setState(() {
        _notice = widget.controller.usage?.plan == SubscriptionPlan.pro
            ? 'Pro restored. You now have unlimited analyses.'
            : 'Purchase restored. Pro may take a moment to appear while the app store and PostParse sync.';
      });
    } else {
      setState(() => _notice = result.message);
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: _listenable,
    builder: (context, _) {
      final theme = Theme.of(context);
      final purchases = widget.controller.purchases;
      final isPro =
          purchases.proActive ||
          widget.controller.usage?.plan == SubscriptionPlan.pro;
      final price = purchases.monthlyPrice ?? r'$4.99';

      return Scaffold(
        appBar: AppBar(leading: const BackButton(), title: const Text('Plans')),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 680),
                child: AppScaleIn(
                  child: AppStagger(
                    children: [
                      Text(
                        'Clarity for your next letter',
                        style: theme.textTheme.headlineMedium,
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Both plans help you understand what your letter says and what to do next.',
                      ),
                      const SizedBox(height: 24),
                      const _PlanCard(
                        title: 'Free',
                        price: 'Free',
                        description: '3 analyses per calendar month',
                        icon: Icons.description_outlined,
                      ),
                      const SizedBox(height: 16),
                      _PlanCard(
                        title: 'Pro',
                        price: '$price/month',
                        description: 'Unlimited analyses',
                        icon: Icons.auto_awesome_outlined,
                        isPro: true,
                      ),
                      const SizedBox(height: 24),
                      if (isPro)
                        const InfoPanel(
                          title: 'Pro is active',
                          body: 'You have unlimited analyses. Manage or cancel the subscription in your app store account.',
                          icon: Icons.verified_outlined,
                        )
                      else ...[
                        if (_notice != null) ...[
                          Semantics(
                            liveRegion: true,
                            child: InfoPanel(
                              title: 'Purchase update',
                              body: _notice!,
                              icon: Icons.info_outline,
                            ),
                          ),
                          const SizedBox(height: 16),
                        ],
                        if (!purchases.configured) ...[
                          const InfoPanel(
                            title: 'Purchases not available',
                            body: 'This build does not include app store purchase configuration.',
                            icon: Icons.storefront_outlined,
                          ),
                          const SizedBox(height: 16),
                        ],
                        FilledButton(
                          key: const Key('purchase-pro'),
                          onPressed: _busy || !purchases.configured
                              ? null
                              : _purchase,
                          child: _busy
                              ? const SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                )
                              : Text('Subscribe for $price/month'),
                        ),
                        const SizedBox(height: 12),
                        OutlinedButton(
                          key: const Key('restore-purchases'),
                          onPressed: _busy || !purchases.configured
                              ? null
                              : _restore,
                          child: const Text('Restore purchases'),
                        ),
                        const SizedBox(height: 16),
                        const Text(
                          'Payment is charged to your app store account. The subscription renews monthly unless canceled at least 24 hours before renewal. Manage or cancel in your app store account.',
                          textAlign: TextAlign.center,
                        ),
                      ],
                      const SizedBox(height: 16),
                      const Text(
                        'PostParse is not legal, medical, or tax advice.',
                        textAlign: TextAlign.center,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    },
  );
}

class _PlanCard extends StatelessWidget {
  const _PlanCard({
    required this.title,
    required this.price,
    required this.description,
    required this.icon,
    this.isPro = false,
  });

  final String title;
  final String price;
  final String description;
  final IconData icon;
  final bool isPro;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Card(
      margin: EdgeInsets.zero,
      color: theme.colorScheme.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(
          color: isPro ? brandTeal : theme.colorScheme.outlineVariant,
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: isPro ? brandAmber : brandTeal, size: 28),
            const SizedBox(height: 12),
            Text(title, style: theme.textTheme.titleLarge),
            const SizedBox(height: 8),
            Text(price, style: theme.textTheme.headlineSmall),
            const SizedBox(height: 12),
            Text(description, style: theme.textTheme.titleMedium),
            const SizedBox(height: 12),
            const Text('Summary, deadlines, actions, and suggested replies.'),
          ],
        ),
      ),
    );
  }
}
