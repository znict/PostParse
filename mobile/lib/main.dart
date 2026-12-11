import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

import 'core/app_config.dart';
import 'core/app_controller.dart';
import 'core/auth/session_controller.dart';
import 'core/observability/sentry_scrubber.dart';
import 'core/theme/app_theme.dart';
import 'features/auth/presentation/auth_link_screen.dart';
import 'features/auth/presentation/sign_in_screen.dart';
import 'shared/widgets/app_shell.dart';

/// The engine hands custom-scheme deep links to the Router as full URIs
/// (postparse://auth?token=…), whose Uri.path is empty — go_router matches
/// routes by path only, so the link would silently land on "/". Rebase the
/// URI onto a path-based location instead.
String deepLinkLocation(String raw) {
  final uri = Uri.tryParse(raw);
  if (uri == null || uri.scheme.isEmpty) {
    return raw.isEmpty ? '/' : raw;
  }
  if (uri.scheme != 'postparse') return raw;
  final path = uri.host.isEmpty ? '/' : '/${uri.host}${uri.path}';
  return Uri(
    path: path,
    queryParameters: uri.queryParametersAll.isEmpty
        ? null
        : uri.queryParametersAll,
  ).toString();
}

GoRouter _buildRouter(
  AppController controller,
  ThemeMode Function() themeMode,
  ValueChanged<ThemeMode> onThemeChanged,
) {
  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      if (state.uri.scheme == 'postparse') {
        return deepLinkLocation(state.uri.toString());
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => ListenableBuilder(
          listenable: controller,
          builder: (context, _) {
            return switch (controller.session.status) {
              SessionStatus.restoring => const _StartupScreen(),
              SessionStatus.signedOut => SignInScreen(
                controller: controller,
                openEmailFlow: state.extra == kOpenEmailFlowExtra,
              ),
              SessionStatus.signedIn => AppShell(
                controller: controller,
                themeMode: themeMode(),
                onThemeChanged: onThemeChanged,
              ),
            };
          },
        ),
      ),
      GoRoute(
        path: '/auth',
        builder: (context, state) => AuthLinkScreen(
          controller: controller,
          token: state.uri.queryParameters['token'],
        ),
      ),
    ],
  );
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  var started = false;
  Future<void> start() async {
    if (started) return;
    started = true;
    final controller = AppController.create();
    runApp(PostParseApp(controller: controller));
  }

  if (AppConfig.sentryDsn.isEmpty) {
    await start();
    return;
  }

  try {
    await SentryFlutter.init((options) {
      options.dsn = AppConfig.sentryDsn;
      options.sendDefaultPii = false;
      options.maxBreadcrumbs = 30;
      options.beforeSend = scrubSentryEvent;
      options.beforeBreadcrumb = scrubSentryBreadcrumb;
    }, appRunner: start);
  } catch (_) {
    // A malformed DSN must never keep the app from launching.
    await start();
  }
}

class PostParseApp extends StatefulWidget {
  const PostParseApp({super.key, required this.controller});

  final AppController controller;

  @override
  State<PostParseApp> createState() => _PostParseAppState();
}

class _PostParseAppState extends State<PostParseApp> {
  ThemeMode _themeMode = ThemeMode.system;
  late final GoRouter _router = _buildRouter(
    widget.controller,
    () => _themeMode,
    (mode) => setState(() => _themeMode = mode),
  );

  @override
  void initState() {
    super.initState();
    unawaited(widget.controller.initialize());
  }

  @override
  Widget build(BuildContext context) => MaterialApp.router(
    title: AppConfig.appName,
    debugShowCheckedModeBanner: false,
    routerConfig: _router,
    theme: postParseTheme(Brightness.light),
    darkTheme: postParseTheme(Brightness.dark),
    themeMode: _themeMode,
  );
}

class _StartupScreen extends StatelessWidget {
  const _StartupScreen();

  @override
  Widget build(BuildContext context) => const Scaffold(
    body: Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            AppConfig.appName,
            style: TextStyle(fontSize: 32, fontWeight: FontWeight.w700),
          ),
          SizedBox(height: 24),
          CircularProgressIndicator(),
        ],
      ),
    ),
  );
}
