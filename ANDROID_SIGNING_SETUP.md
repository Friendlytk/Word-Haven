# Word Haven Android release signing

Word Haven now builds signed release APKs. The signing key must remain stable: Android will reject an update if the APK is signed with a different key.

## Required GitHub Actions secrets

In the repository, open **Settings → Secrets and variables → Actions → New repository secret** and add these four secrets:

- `ANDROID_KEYSTORE_BASE64`: the complete single-line contents of the supplied `ANDROID_KEYSTORE_BASE64.txt` file.
- `ANDROID_KEYSTORE_PASSWORD`: the password supplied separately.
- `ANDROID_KEY_ALIAS`: `wordhavenrelease`.
- `ANDROID_KEY_PASSWORD`: same value as `ANDROID_KEYSTORE_PASSWORD`.

Do not commit the keystore, its password, or the base64 text file to the repository. Keep the original `.jks` file and password in a secure backup. Losing the key means future in-place updates will no longer be possible.

## First signed build and migration

1. Add all four Actions secrets before running the Android workflow.
2. Open **Actions → Build Word Haven Android APK → Run workflow**.
3. Wait for the run to complete successfully and download the `Word-Haven.apk` release asset.
4. Back up any progress you want to keep. Because the existing debug APK was signed with an unretained runner-generated key, uninstall the old Word Haven app, then install this first stable signed APK.
5. From then on, use the in-app **Check for updates** action. Later APKs use the same key and a higher Android versionCode, so they can be installed over the existing app without clearing saved progress.

The app checks the latest public GitHub Release. Android requires the user to approve installation; the app cannot silently install an APK. If Android asks, allow the browser or file manager to install unknown apps.

## Release versioning

The workflow uses the GitHub Actions run number as the Android versionCode and publishes the APK as `Word-Haven.apk` under tags named `word-haven-android-N`. The in-app checker compares that release number with the version embedded in the installed build.
