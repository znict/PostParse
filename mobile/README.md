# PostParse mobile

Flutter app for Android and iOS. It talks to the same PostParse web API as the
PWA; there is no separate mobile backend.

## Run

```sh
flutter run --flavor dev   # Android, app.postparse.dev
flutter run --flavor prod  # Android, app.postparse
```

Android build flavors live in `android/app/build.gradle.kts`:

| Flavor | Application ID     | Display name   |
| ------ | ------------------ | -------------- |
| dev    | `app.postparse.dev` | PostParse Dev  |
| prod   | `app.postparse`     | PostParse      |

Because flavors are defined, every Android build command needs `--flavor dev`
or `--flavor prod`. Without it, Gradle exits without producing an APK and
Flutter prints the misleading "Gradle build failed to produce an .apk file"
error.

## iOS flavors (not set up yet)

Xcode schemes are added before the first flavored iOS build:

1. Open `ios/Runner.xcworkspace` in Xcode.
2. Duplicate the `Runner` scheme as `dev` and `prod`.
3. Point each scheme at its own build configuration with
   `PRODUCT_BUNDLE_IDENTIFIER` set to `app.postparse.dev` and `app.postparse`.
4. Run with `flutter run --flavor dev` (or `prod`) once the schemes exist.
