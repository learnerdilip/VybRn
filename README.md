# Vyb.ai (`VybaiRn`)

Vyb.ai is a conversational matchmaking mobile app built with **React Native**, **Expo SDK 57**, **Expo Router**, and **TypeScript**. Instead of swipe-based profiles, Vyb gets to know users through an AI-guided chat across 10 relationship dimensions and unlocks curated introductions with compatibility breakdowns.

## Features

- **Onboarding & Verification** (`app/onboarding.tsx`): Phone OTP / auth flow, personal basics, partner preferences, photo uploads, and face verification.
- **Vyb Chat** (`app/(tabs)/chat.tsx`): Server-backed conversational matchmaking with SSE token streaming, quick-reply chips, topic switching, and voice sheet support.
- **Introductions & Matches** (`app/(tabs)/matches.tsx`, `app/match/[id].tsx`): Curated match cards, compatibility dimension breakdowns, match actions, and post-date feedback.
- **Profile & Insights** (`app/(tabs)/profile.tsx`, `app/edit-details.tsx`): Vyb progress meter, trait bars, connected accounts, and editable profile details.
- **Home, Notifications & Subscriptions** (`app/(tabs)/home.tsx`, `app/notifications.tsx`, `app/pricing.tsx`, `app/checkout.tsx`): Activity feed, trial status, and membership plans.

---

## Project Structure

```text
├── app/                     # Expo Router screens (file-based routing)
│   ├── (tabs)/              # Main tab screens: home, matches, chat, profile
│   ├── match/[id].tsx       # Match detail & compatibility breakdown
│   ├── onboarding.tsx       # Multi-step onboarding flow
│   └── ...                  # settings, pricing, checkout, notifications, etc.
├── src/
│   ├── components/          # Reusable UI components (chat, onboarding, profile, shell, ui)
│   ├── data/                # Local data & fallback datasets
│   ├── hooks/               # Custom React hooks (useJourney, useOnboarding, API hooks)
│   ├── repositories/        # Data-access wrappers over API clients
│   ├── services/            # Auth, storage, API client, OpenAPI client & spec (src/services/api/)
│   ├── theme/               # Colors, typography, layout tokens
│   └── types/               # Shared TypeScript domain types
├── assets/                  # App icons and splash assets
├── android/                 # Local Android native project (gitignored)
├── app.json                 # Expo app configuration
└── .env                     # Local environment variables (gitignored)
```

- **Path aliases** (`tsconfig.json`): `@/*` maps to `./src/*` and `@app/*` maps to `./app/*`.
- **API contract**: Typed client in `src/services/api/index.ts` generated against `src/services/api/openapi.json`, using `src/services/apiClient.ts` for auth headers, token refresh, and SSE streaming.

---

## Requirements

| Tool | Version / Notes | Link |
| --- | --- | --- |
| **Node.js** | Current LTS (includes `npm`) | [nodejs.org](https://nodejs.org/) |
| **Expo SDK** | `~57.0.24` (React Native `0.86.3`, React `19.2.3`) | [Expo v57 Docs](https://docs.expo.dev/versions/v57.0.0/) |
| **JDK** | OpenJDK 17 (e.g. Azul Zulu or Eclipse Temurin) | [Adoptium](https://adoptium.net/) |
| **Android Studio & SDK** | Compile/Target SDK `36`, Min SDK `24`, Build Tools `36.0.0`, NDK `27.1.12297006` | [Android Studio](https://developer.android.com/studio) |
| **Xcode** *(macOS, iOS only)* | Latest stable for iOS Simulator & builds | [Apple Developer](https://developer.apple.com/xcode/) |
| **EAS CLI** *(optional)* | For Expo cloud builds & submissions | [EAS Build Docs](https://docs.expo.dev/build/introduction/) |
| **Google Play Console** | Verified developer account (for Android publishing) | [Play Console](https://play.google.com/console) |

---

## Running Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root (ignored by git):

```env
# Android Emulator pointing to a local backend on your machine:
# EXPO_PUBLIC_API_URL=http://10.0.2.2:8000

# iOS Simulator pointing to a local backend:
# EXPO_PUBLIC_API_URL=http://localhost:8000

# Deployed HTTPS backend:
EXPO_PUBLIC_API_URL=https://your-backend-url.run.app
```

> **Important:**
> - Use `#` on its own line for comments in `.env` (do **not** use inline `//` comments).
> - Omit any trailing `/` on `EXPO_PUBLIC_API_URL` so paths like `/api/v1/...` do not become `//api/v1/...`.
> - If pointing an Android debug build at a local `http://` server, `android/app/src/debug/AndroidManifest.xml` already allows cleartext traffic in debug builds.

### 3. Start the app

```bash
# Start Expo dev server
npm start

# Run on Android emulator / connected device
npm run android

# Run on iOS Simulator (macOS)
npm run ios

# Run in browser
npm run web
```

### 4. Type-check

```bash
npx tsc --noEmit
```

---

## Publishing to Android (Google Play Store)

### Step 1 — Pre-release checklist

1. **Production API URL**: Ensure `.env` sets `EXPO_PUBLIC_API_URL` to your deployed **HTTPS** backend with no trailing slash.
2. **No cleartext HTTP in release**: Ensure `usesCleartextTraffic` is **not** set to `true` in `app.json`.
3. **Final app identity**: Verify `name`, `slug` (must match `^[a-zA-Z0-9_-]+$`, no dots), `scheme`, `version`, `android.package` (`com.vyb.ai`), and `android.versionCode` in `app.json`, and keep `android/app/build.gradle`, `android/app/src/main/res/values/strings.xml`, and `android/app/src/main/AndroidManifest.xml` in sync.
   - **Note:** `android.package` / `applicationId` can never be changed on Google Play after your first upload.
4. **Release signing**: Ensure `android/app/build.gradle` signs `release` with `signingConfigs.release` (never `signingConfigs.debug`).

---

### Step 2 — Build a signed Android App Bundle (`.aab`)

#### Option A: EAS Build (cloud-managed signing)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile production
```

Set `"android": { "buildType": "app-bundle" }` and your production `EXPO_PUBLIC_API_URL` in the `production` profile of `eas.json`. Because `/android` is gitignored, EAS runs `expo prebuild` from `app.json` and manages the upload keystore automatically.

#### Option B: Local Gradle build

1. **Generate an upload keystore** (once per app — back up the `.jks` file and password securely; never commit them):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 \
     -keystore vyb-upload-key.jks \
     -alias vyb-upload \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure signing credentials** in `android/gradle.properties` (gitignored via `/android`) **or** `~/.gradle/gradle.properties` (recommended if you ever run `npx expo prebuild --clean`):

   ```properties
   VYB_UPLOAD_STORE_FILE=../../vyb-upload-key.jks
   VYB_UPLOAD_KEY_ALIAS=vyb-upload
   VYB_UPLOAD_STORE_PASSWORD=<your-keystore-password>
   VYB_UPLOAD_KEY_PASSWORD=<your-key-password>
   ```

   *(If storing these in `~/.gradle/gradle.properties`, use the absolute path to `vyb-upload-key.jks`. You can also pass them as environment variables with the same names.)*

3. **Build the release `.aab`**:

   ```bash
   cd android && ./gradlew bundleRelease
   ```

   The signed bundle is output to:

   ```text
   android/app/build/outputs/bundle/release/app-release.aab
   ```

---

### Step 3 — Upload & publish in Google Play Console

1. **Create the app** in [Google Play Console](https://play.google.com/console) → **Create app**.
2. **Complete the required Dashboard declarations**:
   - **Store listing**: App name, short & full description, 512×512 PNG icon, 1024×500 feature graphic, and at least 2 phone screenshots.
   - **Privacy Policy**: Live public URL (required since the app collects phone/email, profile data, photos, and verification selfies).
   - **Data safety**: Declare all collected/shared data types and provide an **account & data deletion URL**.
   - **App access**: Provide test instructions (e.g. a demo phone number + fixed OTP) so Google reviewers can sign in.
   - **Content rating** (IARC questionnaire), **Target audience** (18+), and **Ads / Financial features** declarations.
3. **Test tracks**:
   - Upload `app-release.aab` to **Testing → Internal testing** first to verify installation and API connectivity on a real device (Play App Signing is enabled automatically).
   - **Personal developer accounts**: Google requires a **Closed testing** track with at least **12 testers opted-in continuously for 14 days** before applying for Production access. *(Organization accounts with a D-U-N-S number skip this step.)*
4. **Release to Production**:
   - Promote the tested release to **Production** and submit for review.
   - For every subsequent upload, increment `versionCode` in both `app.json` and `android/app/build.gradle` (and update `version` / `versionName` as needed).

---

## Troubleshooting

### `[CXX1101] NDK at .../Android/sdk/ndk/27.1.12297006 did not have a source.properties file`

This happens when a previous NDK download was interrupted, leaving an empty or partial directory (often containing only `.installer/`). Remove the broken folder and reinstall NDK `27.1.12297006`:

```bash
rm -rf ~/Library/Android/sdk/ndk/27.1.12297006
~/Library/Android/sdk/cmdline-tools/latest/bin/sdkmanager "ndk;27.1.12297006"
```

*(Alternatively, after deleting the folder, install **NDK (Side by side) 27.1.12297006** via Android Studio → Settings → Languages & Frameworks → Android SDK → SDK Tools.)*

