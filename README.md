# PlayGround

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Created using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/rayshonjones73-bit/PlayGround)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/rayshonjones73-bit/PlayGround)

- 🎮 [Open the project](https://go.ondev.store/rayshonjones73-bit/PlayGround).
- ✨ [Remix this project](https://go.ondev.store/rayshonjones73-bit/PlayGround?remix=1).
- 💻 [Explore the source](https://github.com/rayshonjones73-bit/PlayGround).
- 🛠️ [Check build runs](https://github.com/rayshonjones73-bit/PlayGround/actions).
- 🐛 [Report an issue](https://github.com/rayshonjones73-bit/PlayGround/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/rayshonjones73-bit).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
<!-- omgithub:readme:end -->

## Android builds

This project uses Capacitor to package the game for Android. Node.js 22+ and Android SDK 36 are required.

```sh
npm install
npm run android:sync
npm run android:debug
npm run android:bundle
```

Outputs:

- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk` (debug-signed, for testing)
- Release AAB: `android/app/build/outputs/bundle/release/app-release.aab` (requires an upload key before Play Console upload)

The release AAB is not signed for Play upload until a developer-owned upload keystore is configured. Keep that key and its passwords private and backed up. Update `versionCode` in `android/app/build.gradle` for every Play release.

