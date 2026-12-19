# Google Play Store Publishing Guide — Earth's Kitchen (Bhumiya Adugemane)

**App Name:** Earth's Kitchen (`Bhumiya Adugemane · ಭೂಮಿಯ ಅಡುಗೆಮನೆ`)
**Package ID:** `io.github.studentcybrarians.earthkitchen`
**Live Privacy Policy URL:** `https://student-cybrarians.github.io/earth-kitchen/privacy.html`
**Live Data Deletion URL:** `https://student-cybrarians.github.io/earth-kitchen/delete-account.html`

---

## Why Play Store Upload Requires Your Google Account Action Once
An AI assistant cannot pay the \$25 Play Console developer fee, complete personal KYC/government ID verification, or create your Play Console app entry for the first time without your personal Google identity and payment card. Everything technical—`.aab` bundle generation, Play-compliant manifest stripping `REQUEST_INSTALL_PACKAGES`, live Privacy Policy & Deletion pages, and automated Play API upload CI—is **already ready**.

## Exact Steps to Publish Publicly on Google Play Store

1. **Register Google Play Console Developer Profile**
   - Sign in at https://play.google.com/console with your Google Account, pay the one-time **\$25** fee, and complete Google's **ID & phone verification**.
2. **Add Release Keystore Secrets to GitHub (Required for Play Store)**
   - Play Store rejects `-debug.aab` builds. Generate a `.jks` upload keystore once:
     ```bash
     keytool -genkey -v -keystore earthkitchen-release.jks -alias earthkitchen -keyalg RSA -keysize 2048 -validity 10000
     ```
   - Encode it to Base64 and add these 4 secrets in `GitHub Repo → Settings → Secrets and variables → Actions`:
     - `KEYSTORE_BASE64`
     - `KEYSTORE_PASSWORD`
     - `KEY_ALIAS` (`earthkitchen`)
     - `KEY_PASSWORD`
   - Re-run **Build Play Store AAB** (or push a new tag) to produce **`EarthKitchen-playstore-release.aab`**.
3. **Create App & Complete Store Setup in Play Console**
   - **App name:** `Earth's Kitchen — Bhumiya Adugemane`
   - **Category:** Food & Drink · **Free**
   - **Privacy Policy URL:** `https://student-cybrarians.github.io/earth-kitchen/privacy.html`
   - **Account/Data Deletion URL:** `https://student-cybrarians.github.io/earth-kitchen/delete-account.html`
   - **Data Safety:** Declare local device storage, optional Camera (`Fridge Scan` & `Live Stove Assistant`), optional Microphone (`Live Voice`), and no third-party ad-SDK tracking (update Data Safety later if you add AdMob!).
   - **Graphics:** 512×512 icon, 1024×500 feature graphic, and 2+ phone screenshots.
4. **First Upload (Manual Once in Play Console)**
   - Upload `EarthKitchen-playstore-release.aab` into **Internal Testing** / **Closed Testing**.
   - *(Note: New personal Play Console accounts require a 14-day closed test with opted-in testers before unlocking Production public release.)*
5. **Enable Hands-Free Auto-Uploads for Future Versions**
   - Create a Play Console Google Cloud Service Account JSON (`PLAY_SERVICE_ACCOUNT_JSON` secret in GitHub Actions).
   - Once set alongside the keystore secrets, `.github/workflows/build-playstore-aab.yml` automatically uploads future tagged releases (`internal` by default, or set repo variable `PLAY_TRACK=production`).

---

## Enabling Live Google AdMob / AdSense Monetization (Optional)
Earth's Kitchen ships with non-intrusive culinary sponsor banners (`AdBannerSlot.tsx`) and a user **Ad-Free Studio** toggle in **Settings → Culinary Sponsor Banners & Monetization**.
When you are ready to serve live Google AdMob banners in the Play Store build:
1. Create an Android app entry in **Google AdMob** (`https://admob.google.com`) and copy your **App ID** (`ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`) + **Banner Ad Unit ID**.
2. Install `@capacitor-community/admob`, add `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="YOUR_ADMOB_APP_ID" />` inside `android/app/src/main/AndroidManifest.xml`, and declare `Contains ads = Yes` + Advertising ID usage in Play Console Data Safety.
3. Paste your Banner Ad Unit ID or Web AdSense Client ID into **Settings → Publisher AdMob / AdSense Unit IDs**.
