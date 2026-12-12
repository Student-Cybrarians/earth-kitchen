# EarthKitchen — Global & Indian (N/S/E/W) Live AI Culinary Studio

**Web App + Installable PWA + Native Android APK** built with Vite, React, TypeScript, Tailwind CSS, Capacitor, and Google Gemini Live & Vision APIs.

---

## Key Capabilities
- **All Continents -> Countries -> States + Deep Indian Quadrants (`North`, `South`, `East`, `West`)**: Curated regional dishes with authentic spice DNA, cooking fats, techniques (*ways to cook*), sensory cues, and cultural origin stories—plus **Gemini AI Chef** to craft any state or dish on Earth and cache it offline.
- **Dynamic 4-Way Macro Toggle (`None` / `Protein` / `Carbs` / `Mix`)**: Dynamically adapts ingredients, swaps, and per-serving kcal/protein/carbs/fat macros—alongside **Serving Scaler** & **Spice Tolerance (`Mild`, `Authentic`, `Fiery`)**.
- **Step-by-Step Cook Mode**: Interactive ingredient checklists, multi-timer dock with audio chime, **Screen Wake Lock**, and **Hands-Free Voice Commands** (`"Next"`, `"Back"`, `"Repeat"`, `"Timer"`).
- **Gemini Dish-Context Chat & Live Stove Camera ("Stove Eye")**: Inside every selected dish, chat with full recipe/step/macro awareness or stream live camera frames + voice via **Gemini Multimodal Live WebSocket** (`BidiGenerateContent`) or **Auto Pan-Watch Vision Loop**.
- **Fridge & Spice-Rack Vision Scanner**: Snap your fridge or masala box to get matched dishes and zero-waste 15-minute ideas.
- **Smart Grocery List**: Scaled missing-ingredient list with **WhatsApp Share**, **Clipboard Copy**, and **Print / Save PDF**.

---

## Local Development

```bash
npm install
npm run dev       # Start Web App
npm test          # Run Vitest unit tests
npm run build     # Build Web + PWA bundle (dist/)
npx cap sync android
```

---

## GitHub (`Student-Cybrarians`) Store & Auto-Build APK

Since Android SDK / JDK builds run automatically in GitHub Actions:

1. Create a repository on GitHub under your **Student-Cybrarians** account (for example `Student-Cybrarians/earth-kitchen`).
2. Push this `earth-kitchen/` folder:
   ```bash
   git init
   git add .
   git commit -m "feat: EarthKitchen Web + PWA + Android APK studio"
   git branch -M main
   git remote add origin https://github.com/Student-Cybrarians/earth-kitchen.git
   git push -u origin main
   ```
3. Open **Actions -> Build Signed Android APK & Release** on GitHub to download the APK + `SHA256SUMS.txt`, and enable **Settings -> Pages -> Source: GitHub Actions** for live Web/PWA hosting!

### Clean Signed Releases (Preventing "Unknown / Unrecognized App" Warnings)
To sign every release with a consistent trusted developer certificate (instead of a temporary debug key) and publish direct auto-updates:
1. Generate a persistent Android keystore once locally (`keytool -genkey -v -keystore earthkitchen-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias earthkitchen`).
2. Add these 4 Repository Secrets in `Student-Cybrarians/earth-kitchen` (**Settings -> Secrets and variables -> Actions**):
   - `KEYSTORE_BASE64` (base64 of `.jks`)
   - `KEYSTORE_PASSWORD`
   - `KEY_ALIAS` (`earthkitchen`)
   - `KEY_PASSWORD`
3. Push a version tag (`git tag v1.0.1 && git push origin v1.0.1`) — GitHub Actions automatically builds the R8-minified signed `EarthKitchen-release.apk`, computes `SHA256SUMS.txt`, and publishes a GitHub Release that the in-app **Auto-Updater** detects and installs.

## License
Distributed under the [MIT License](./LICENSE).

