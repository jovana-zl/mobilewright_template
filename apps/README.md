# apps/

Put the app binaries under test here. They are git-ignored (see `.gitignore`).

| Platform | File type | `.env` variable |
|---|---|---|
| Android (emulator + real) | `.apk` | `ANDROID_APP_PATH` |
| iOS simulator | `.app` (simulator build) | `IOS_APP_PATH` |
| iOS real device | signed `.ipa` | `IOS_REAL_APP_PATH` |

## Example app

`mda-2.3.0-27.apk`: Sauce Labs "My Demo App" (Android 2.3.0)

- Package: `com.saucelabs.mydemoapp.android`
- Launch activity: `com.saucelabs.mydemoapp.android.view.activities.SplashActivity`
- ABIs: arm64-v8a, armeabi-v7a, x86, x86_64 (emulators and real devices)

## Read the package name of any APK

```bash
~/Library/Android/sdk/build-tools/<version>/aapt2 dump badging apps/<file>.apk | grep package:
```
