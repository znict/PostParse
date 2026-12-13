import 'package:flutter/material.dart';

import '../../core/app_controller.dart';
import '../../features/capture/presentation/capture_screen.dart';
import '../../features/history/presentation/history_screen.dart';
import '../../features/settings/presentation/settings_screen.dart';
import '../../features/usage/presentation/usage_screen.dart';

class AppShell extends StatefulWidget {
  const AppShell({
    super.key,
    required this.controller,
    required this.themeMode,
    required this.onThemeChanged,
  });

  final AppController controller;
  final ThemeMode themeMode;
  final ValueChanged<ThemeMode> onThemeChanged;

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _selectedIndex = 0;

  void _openUsage() => Navigator.of(context).push<void>(
    MaterialPageRoute(
      builder: (_) => UsageScreen(controller: widget.controller),
    ),
  );

  @override
  Widget build(BuildContext context) {
    final usage = widget.controller.usage;
    final usageLabel = usage == null
        ? null
        : usage.unlimited
        ? 'Pro'
        : '${usage.limit - usage.count.clamp(0, usage.limit)} of ${usage.limit} left';

    return Scaffold(
      appBar: AppBar(
        title: const Text('PostParse'),
        actions: [
          if (usageLabel != null)
            Padding(
              padding: const EdgeInsets.only(right: 4),
              child: Center(
                child: InkWell(
                  key: const Key('usage-chip'),
                  borderRadius: BorderRadius.circular(999),
                  onTap: _openUsage,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: Theme.of(context)
                          .colorScheme
                          .surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(999),
                    ),
                    child: Text(usageLabel),
                  ),
                ),
              ),
            ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: IndexedStack(
          index: _selectedIndex,
          children: [
            CaptureScreen(controller: widget.controller),
            HistoryScreen(
              controller: widget.controller,
              onCapture: () => setState(() => _selectedIndex = 0),
            ),
            SettingsScreen(
              controller: widget.controller,
              themeMode: widget.themeMode,
              onThemeChanged: widget.onThemeChanged,
            ),
          ],
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (index) {
          setState(() => _selectedIndex = index);
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.document_scanner_outlined),
            selectedIcon: Icon(Icons.document_scanner),
            label: 'Capture',
          ),
          NavigationDestination(icon: Icon(Icons.history), label: 'History'),
          NavigationDestination(
            icon: Icon(Icons.settings_outlined),
            selectedIcon: Icon(Icons.settings),
            label: 'Settings',
          ),
        ],
      ),
    );
  }
}
