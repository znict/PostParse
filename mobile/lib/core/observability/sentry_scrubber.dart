import 'package:sentry_flutter/sentry_flutter.dart';

SentryEvent? scrubSentryEvent(SentryEvent event, Hint hint) {
  event.request = null;
  event.user = null;
  // `extra` is deprecated but still serialized, so it must be scrubbed.
  // ignore: deprecated_member_use
  event.extra?.clear();
  event.breadcrumbs = event.breadcrumbs
      ?.map(_scrubBreadcrumb)
      .whereType<Breadcrumb>()
      .toList();
  return event;
}

Breadcrumb? scrubSentryBreadcrumb(Breadcrumb? breadcrumb, Hint hint) {
  if (breadcrumb == null) return null;
  return _scrubBreadcrumb(breadcrumb);
}

Breadcrumb? _scrubBreadcrumb(Breadcrumb breadcrumb) {
  final category = breadcrumb.category;
  if (category != null &&
      (category.startsWith('http') || category == 'console')) {
    return null;
  }
  return Breadcrumb(
    category: category,
    type: breadcrumb.type,
    level: breadcrumb.level,
  );
}
