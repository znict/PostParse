import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/api/api_client.dart';
import '../../../core/app_controller.dart';
import '../../../core/theme/app_motion.dart';
import '../../../core/theme/brand_tokens.dart';
import '../../../core/widgets/app_fade_in.dart';
import '../../../core/widgets/pressable_scale.dart';
import '../../../shared/widgets/page_content.dart';

final RegExp _emailPattern = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');

class SignInScreen extends StatefulWidget {
  const SignInScreen({
    super.key,
    required this.controller,
    this.openEmailFlow = false,
  });

  final AppController controller;
  final bool openEmailFlow;

  @override
  State<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends State<SignInScreen> {
  final _emailController = TextEditingController();
  final _emailFocusNode = FocusNode();
  final _formKey = GlobalKey<FormState>();

  bool _emailMode = false;
  bool _submitting = false;
  bool _sent = false;
  String? _error;
  String _sentTo = '';
  int _resendSeconds = 0;
  Timer? _cooldownTimer;

  @override
  void initState() {
    super.initState();
    _emailMode = widget.openEmailFlow;
  }

  @override
  void dispose() {
    _cooldownTimer?.cancel();
    _emailController.dispose();
    _emailFocusNode.dispose();
    super.dispose();
  }

  bool get _busy => widget.controller.session.busy || _submitting;

  void _startCooldown() {
    _resendSeconds = 60;
    _cooldownTimer?.cancel();
    _cooldownTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      setState(() {
        _resendSeconds -= 1;
        if (_resendSeconds <= 0) timer.cancel();
      });
    });
  }

  Future<void> _submitEmailLink({required bool resend}) async {
    if (_submitting) return;
    setState(() => _error = null);

    if (!resend && !_validateEmail()) return;

    setState(() => _submitting = true);
    try {
      await widget.controller.requestEmailSignInLink(
        _emailController.text.trim(),
      );
      setState(() {
        _sent = true;
        _sentTo = _emailController.text.trim();
      });
      _startCooldown();
    } on ApiFailure catch (error) {
      setState(() {
        _error = error.isNetwork
            ? 'You appear to be offline. Check your connection and try again.'
            : error.message;
      });
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  bool _validateEmail() {
    final valid = _formKey.currentState?.validate() ?? false;
    if (!valid) _emailFocusNode.requestFocus();
    return valid;
  }

  void _resetEmailForm() {
    _cooldownTimer?.cancel();
    setState(() {
      _sent = false;
      _error = null;
      _resendSeconds = 0;
      _emailController.clear();
    });
    _emailFocusNode.requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    final session = widget.controller.session;
    final theme = Theme.of(context);
    final reduceMotion = MediaQuery.of(context).disableAnimations;

    return Scaffold(
      body: SafeArea(
        child: PageContent(
          children: [
            const SizedBox(height: 24),
            AppFadeIn(
              offsetY: 4,
              child: Text(
                'PostParse',
                style: theme.textTheme.headlineMedium?.copyWith(
                  color: brandTealDeep,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
            const SizedBox(height: 24),
            Container(
              padding: const EdgeInsets.all(28),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [brandTeal, brandTealDeep],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(28),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.document_scanner_outlined,
                    size: 40,
                    color: Colors.white,
                  ),
                  const SizedBox(height: 28),
                  Text(
                    'Snap any bill. Decode it in seconds.',
                    style: theme.textTheme.headlineLarge?.copyWith(
                      color: Colors.white,
                      height: 1.15,
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'Understand deadlines, required actions, and what to say next in plain English.',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      height: 1.5,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),
            Text(
              'Sign in to keep your decodes',
              style: theme.textTheme.titleLarge,
            ),
            const SizedBox(height: 8),
            const Text(
              'Use the same account you use on the web. Your free analyses stay connected to one account.',
            ),
            const SizedBox(height: 24),
            if (session.notice != null) ...[
              InfoPanel(
                title: 'Sign in again',
                body: session.notice!,
                icon: Icons.lock_clock_outlined,
              ),
              const SizedBox(height: 16),
            ],
            if (!session.googleConfigured) ...[
              const InfoPanel(
                title: 'Google sign-in is not configured',
                body: 'This build is missing its OAuth client configuration. Install a build with the PostParse Google client IDs.',
                icon: Icons.settings_outlined,
              ),
              const SizedBox(height: 16),
            ],
            if (_error != null) ...[
              Text(
                _error!,
                style: TextStyle(
                  color: theme.colorScheme.error,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 16),
            ],
            AnimatedSwitcher(
              duration: reduceMotion ? Duration.zero : AppMotion.base,
              child: _sent
                  ? _buildSentState(theme)
                  : _buildSignInSection(theme),
            ),
            const SizedBox(height: 24),
            const InfoPanel(
              title: 'Not a contract scanner.',
              body: 'Built for medical bills, parking tickets, tax notices, and HOA letters.',
              icon: Icons.mail_outline,
            ),
            const SizedBox(height: 24),
            const Text(
              'PostParse is not legal, medical, or tax advice.',
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSignInSection(ThemeData theme) {
    return Column(
      key: const ValueKey('sign-in-actions'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        PressableScale(
          enabled: !(_busy || !widget.controller.session.googleConfigured),
          child: FilledButton.icon(
            key: const Key('google-sign-in'),
            onPressed: _busy || !widget.controller.session.googleConfigured
                ? null
                : () => widget.controller.signIn(),
            icon: _busy
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : Image.asset(
                    'assets/images/google_g.png',
                    width: 18,
                    height: 18,
                    excludeFromSemantics: true,
                  ),
            label: Text(_busy ? 'Signing in…' : 'Continue with Google'),
          ),
        ),
        const SizedBox(height: 16),
        const Text(
          'We use Google to verify your email. PostParse never receives your Google password.',
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 24),
        _RowDivider(label: 'or'),
        const SizedBox(height: 24),
        if (!_emailMode)
          PressableScale(
            enabled: !_busy,
            child: OutlinedButton.icon(
              key: const Key('email-sign-in'),
              onPressed: _busy
                  ? null
                  : () => setState(() {
                      _emailMode = true;
                      _error = null;
                    }),
              icon: const Icon(Icons.mail_outline),
              label: const Text('Sign in with email'),
            ),
          )
        else
          _buildEmailForm(theme),
      ],
    );
  }

  Widget _buildEmailForm(ThemeData theme) {
    return Form(
      key: _formKey,
      child: Column(
        key: const ValueKey('email-form'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextFormField(
            key: const Key('email-field'),
            controller: _emailController,
            focusNode: _emailFocusNode,
            keyboardType: TextInputType.emailAddress,
            autofillHints: const [AutofillHints.email],
            textInputAction: TextInputAction.done,
            inputFormatters: [FilteringTextInputFormatter.singleLineFormatter],
            decoration: const InputDecoration(
              labelText: 'Email address',
              hintText: 'you@example.com',
            ),
            onFieldSubmitted: (_) => _submitEmailLink(resend: false),
            validator: (value) {
              final email = value?.trim() ?? '';
              if (email.isEmpty) return 'Enter your email address.';
              if (!_emailPattern.hasMatch(email)) {
                return 'That doesn\'t look like an email address. Check it and try again.';
              }
              return null;
            },
          ),
          const SizedBox(height: 8),
          Text(
            'We email you a sign-in link. It works once and expires in 10 minutes.',
            style: theme.textTheme.bodySmall,
          ),
          const SizedBox(height: 16),
          FilledButton.icon(
            key: const Key('email-link-submit'),
            onPressed: _submitting
                ? null
                : () => _submitEmailLink(resend: false),
            icon: _submitting
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.send_outlined),
            label: Text(_submitting ? 'Sending…' : 'Email me a sign-in link'),
          ),
          const SizedBox(height: 8),
          TextButton(
            onPressed: _submitting
                ? null
                : () => setState(() {
                    _emailMode = false;
                    _error = null;
                  }),
            child: const Text('Use Google instead'),
          ),
        ],
      ),
    );
  }

  Widget _buildSentState(ThemeData theme) {
    return Column(
      key: const ValueKey('email-sent'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        InfoPanel(
          title: 'Check your inbox',
          body:
              'We sent a sign-in link to $_sentTo. It works once and expires in 10 minutes.',
          icon: Icons.mark_email_read_outlined,
        ),
        const SizedBox(height: 8),
        _buildResendActions(),
      ],
    );
  }

  Widget _buildResendActions() {
    final waiting = _resendSeconds > 0;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TextButton(
          key: const Key('email-resend'),
          onPressed: _submitting || waiting
              ? null
              : () => _submitEmailLink(resend: true),
          child: Text(
            waiting ? 'Resend link in $_resendSeconds s' : 'Resend link',
          ),
        ),
        TextButton(
          onPressed: _submitting ? null : _resetEmailForm,
          child: const Text('Use a different email'),
        ),
      ],
    );
  }
}

class _RowDivider extends StatelessWidget {
  const _RowDivider({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final color = Theme.of(context).dividerColor;
    return Row(
      children: [
        Expanded(child: Divider(color: color)),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12),
          child: Text(label, style: Theme.of(context).textTheme.bodySmall),
        ),
        Expanded(child: Divider(color: color)),
      ],
    );
  }
}
