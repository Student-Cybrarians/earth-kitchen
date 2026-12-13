# Google Play Store Publishing Guide — EarthKitchen

EarthKitchen builds **two Android distribution flavors** from the same codebase (`android/app/build.gradle`):

1. **`direct` flavor (`EarthKitchen-release.apk`)** — For direct GitHub Releases sideloading. Includes `REQUEST_INSTALL_PACKAGES` for full native APK updates plus silent OTA web-bundle self-updates.
2. **`playstore` flavor (`EarthKitchen-playstore-release.aab`)** — Built specifically for **Google Play Console**. Strips `REQUEST_INSTALL_PACKAGES` (required by Google Play policy) while keeping **Silent OTA Self-Updating** active for UI, recipes, prompts, and feature updates.

---

## Step-by-Step Play Store Release Checklist

1. **Create a Google Play Console Account**
   - Register at https://play.google.com/console (one-time \$25 developer registration fee + identity verification).
2. **Download Your Signed `.aab` Bundle**
   - Make sure your GitHub repository Secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) are configured in `Settings → Secrets and variables → Actions`.
   - Download `EarthKitchen-playstore-release.aab` from the **Build Play Store AAB** GitHub Actions workflow artifact or the `v1.1.0` GitHub Release assets.
3. **Add Play App Signing & Android OAuth SHA-1**
   - Enroll the app in **Google Play App Signing** when uploading the first `.aab`.
   - Copy the **App signing key certificate SHA-1** from `Release → Setup → App integrity` in Play Console and register an Android OAuth Client ID (if distributing natively) alongside your Web OAuth Client ID.
4. **Complete Store Listing & Graphics**
   - **App Name:** EarthKitchen — Global & Indian AI Chef
   - **Package ID:** `io.github.studentcybrarians.earthkitchen`
   - **Category:** Food & Drink
   - **Graphics Needed:** 512×512 Hi-res icon, 1024×500 Feature graphic, and at least 2 phone screenshots.
5. **Privacy Policy & Data Safety Declaration**
   - Host a public Privacy Policy URL (e.g., on GitHub Pages) stating that:
     - Cooking history is stored locally on-device in IndexedDB (`earthkitchen_history_v1`).
     - API keys / Google OAuth tokens are sealed on-device with AES-GCM Web Crypto and sent only directly to Google Gemini APIs when the user triggers AI requests.
     - Camera/microphone access is used solely for optional Live Stove Assistant and Fridge Scan features.
   - Declare `CAMERA` and `RECORD_AUDIO` as optional user-initiated features in the Play Console App Content section.
6. **Upload to Internal Testing → Closed Testing → Production**
   - Upload `EarthKitchen-playstore-release.aab` to **Internal testing** first, verify on your Android device, then submit for Play Store production review.

> **Optional Automation:** You can add `PLAY_SERVICE_ACCOUNT_JSON` to `.github/workflows/build-playstore-aab.yml` using `r0adkll/upload-google-play@v1` once your Play Console app entry exists.
