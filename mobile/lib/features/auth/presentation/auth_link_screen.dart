import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_client.dart';
import '../../../core/app_controller.dart';
import '../../../shared/widgets/page_content.dart';

/// Extra passed to the `/` route so the sign-in screen opens
/// directly on the email-link form.
const String kOpenEmailFlowExtra = 'email-flow';

class AuthLinkScreen extends StatefulWidget {
  const AuthLinkScreen({super.key, required this.controller, this.token});

  final AppController controller;
  final String? token;

  @override
  State<AuthLinkScreen> createState() => _AuthLinkScreenState();
}

class _AuthLinkScreenState extends State<AuthLinkScreen> {
  bool _verifying = false;
  String? _error;
  bool _invalid = false;
  bool _offline = false;

  @override
  void initState() {
    super.initState();
    final token = widget.token;
    if (token != null && token.isNotEmpty) {
      _verify(token);
    }
  }

  Future<void> _verify(String token) async {
    if (_verifying) return;
    setState(() {
      _verifying = true;
      _error = null;
    });

    try {
      final signedIn = await widget.controller.signInWithEmailToken(token);
      if (!mounted) return;
      if (signedIn) {
        context.go('/');
        return;
      }
      setState(() {
        _verifying = false;
        _error = 'We could not sign you in. Please try again.';
      });
    } on ApiFailure catch (error) {
      if (!mounted) return;
      setState(() {
        _verifying = false;
        _invalid = error.isInvalidToken;
        _offline = error.isNetwork;
        _error = error.isNetwork
            ? 'You appear to be offline. Check your connection and try again.'
            : error.message;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _verifying = false;
        _error = 'We could not sign you in. Please try again.';
      });
    }
  }

  void _sendNewLink() {
    context.go('/', extra: kOpenEmailFlowExtra);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final token = widget.token;
    final hasToken = token != null && token.isNotEmpty;

    return Scaffold(
      body: SafeArea(
        child: PageContent(
          children: [
            const SizedBox(height: 24),
            Text(
              'PostParse',
              style: theme.textTheme.headlineMedium?.copyWith(
                color: Theme.of(context).colorScheme.primary,
                fontWeight: FontWeight.w800,
              ),
            ),
            const SizedBox(height: 48),
            if (_verifying) ...[
              const SizedBox(height: 32),
              const Center(child: CircularProgressIndicator()),
              const SizedBox(height: 24),
              const Center(child: Text('Signing you in…')),
            ] else if (!hasToken) ...[
              _buildPanel(
                context,
                icon: Icons.link_off,
                title: 'This link is missing its sign-in code',
                body:
                    'Open the email on this phone and tap the link again. '
                    'Sign-in links work once and expire after 10 minutes.',
              ),
              const SizedBox(height: 16),
              FilledButton(
                key: const Key('send-new-link'),
                onPressed: _sendNewLink,
                child: const Text('Send a new link'),
              ),
            ] else if (_error != null) ...[
              _buildPanel(
                context,
                icon: _invalid
                    ? Icons.timer_off_outlined
                    : _offline
                    ? Icons.wifi_off
                    : Icons.error_outline,
                title: _invalid
                    ? 'This link expired or was already used'
                    : _offline
                    ? 'You appear to be offline'
                    : 'We could not sign you in',
                body: _invalid
                    ? 'Sign-in links work once and expire after 10 minutes. '
                          'Send a new link from the app and tap it right away.'
                    : _error!,
              ),
              const SizedBox(height: 16),
              if (!_invalid) ...[
                FilledButton(
                  onPressed: () => _verify(token),
                  child: const Text('Try again'),
                ),
                const SizedBox(height: 8),
              ],
              TextButton(
                onPressed: _sendNewLink,
                child: const Text('Send a new link'),
              ),
            ],
            const SizedBox(height: 48),
            const Text(
              'PostParse is not legal, medical, or tax advice.',
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPanel(
    BuildContext context, {
    required IconData icon,
    required String title,
    required String body,
  }) {
    final theme = Theme.of(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: theme.colorScheme.primary),
            const SizedBox(height: 12),
            Text(title, style: theme.textTheme.titleMedium),
            const SizedBox(height: 8),
            Text(body),
          ],
        ),
      ),
    );
  }
}
