# Publishing QuantumLab to Google Play

This guide takes you from the source in this repository to a live Play Store listing.
Everything described here was executed in this workspace for the verification build,
except the steps that require **your** Google Play Console account.

---

## 0. What is already done

| Item | Location | Status |
| --- | --- | --- |
| Android project (Gradle 8.9 / AGP 8.7.3, `compileSdk 35`, `minSdk 24`, `targetSdk 35`) | `android/` | builds |
| App ID | `com.quantumlab.simulator` | configured |
| Version | `versionCode 1`, `versionName 1.0.0` | configured in `android/gradle.properties` |
| Permissions | `INTERNET`, `ACCESS_NETWORK_STATE`, `com.android.vending.BILLING` | minimal, no storage/location |
| Google Play Billing | `android/app/src/main/java/com/quantumlab/simulator/BillingBridge.java` (Billing Library 7.1.1) | wired to `window.QuantumLabBilling` |
| Signed release AAB | `play-store/artifacts/quantumlab-1.0.0-release.aab` | built + signed (demo key, see §2) |
| Signed release APK (for device testing) | `play-store/artifacts/quantumlab-1.0.0-release.apk` | built + signed |
| App icon (512 px + all mipmap densities) | `public/brand/icon-512.png`, `android/app/src/main/res/mipmap-*` | generated |
| Adaptive + monochrome icon | `android/app/src/main/res/mipmap-anydpi-v26/`, `drawable-nodpi/ic_launcher_foreground.png` | generated |
| Splash screen | `Theme.QuantumLab.Splash` (core-splashscreen) | configured |
| Feature graphic 1024×500 | `play-store/assets/feature-graphic-1024x500.png` | generated |
| High-res icon 1024×1024 | `play-store/assets/icon-1024.png` | generated |
| Privacy policy page | `/privacy` route + `docs/PRIVACY_POLICY.md` | written |
| CI workflow that builds the signed AAB | `.github/workflows/android-release.yml` | written |

**Not done in this workspace (needs your accounts):** Play Console app creation,
subscription product creation, service-account credentials, RTDN Pub/Sub topic, and
Play Store screenshots (see §7 — a script is provided that captures them from the
running app; screenshots must show the real app).

---

## 1. Prerequisites

```bash
# JDK 17
java -version            # openjdk 17.x

# Android SDK (command line tools), then:
sdkmanager --licenses
sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools"
export ANDROID_HOME="$HOME/android-sdk"
```

Android Studio Hedgehog or newer works as well and provides the same SDK.

## 2. Create your own upload keystore (do this before the real release)

The repository ships a **demo** keystore (`android/quantumlab-upload.jks`,
password `QuantumLab2026!`) that was generated to prove the release build works.
Never ship with it.

```bash
keytool -genkeypair -v \
  -keystore quantumlab-upload.jks \
  -alias quantumlab \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Your Name, OU=Mobile, O=Your Company, L=City, C=DE"
```

Create `android/keystore.properties` (already listed in `android/.gitignore`):

```properties
storeFile=quantumlab-upload.jks
storePassword=…
keyAlias=quantumlab
keyPassword=…
```

Alternatively export `QUANTUMLAB_KEYSTORE_PATH`, `QUANTUMLAB_KEYSTORE_PASSWORD`,
`QUANTUMLAB_KEY_ALIAS`, `QUANTUMLAB_KEY_PASSWORD` — the Gradle script reads either.

> Back up the keystore and its passwords. With Play App Signing you can always
> request an upload-key reset, but losing the key is still avoidable pain.

## 3. Point the app at your deployment

The Android app is a native WebView shell around the QuantumLab web app; the
simulation engine runs on-device inside the WebView.

```bash
cd android
./gradlew bundleRelease -Pquantumlab.webAppUrl=https://your-domain.example
```

or set `quantumlab.webAppUrl` in `android/gradle.properties`, or export
`QUANTUMLAB_WEB_APP_URL`. The `debug` build type defaults to `http://10.0.2.2:3000`
(the Android emulator's alias for your machine) so you can run `npm run dev`
locally. Cleartext HTTP is only allowed for `10.0.2.2` / `localhost`
(`res/xml/network_security_config.xml`); everything else must be HTTPS.

## 4. Build the release bundle

```bash
cd android
./gradlew clean bundleRelease assembleRelease
# → app/build/outputs/bundle/release/app-release.aab
# → app/build/outputs/apk/release/app-release.apk
```

CI: `.github/workflows/android-release.yml` does the same on every `v*` tag or manual
dispatch. Add these repository secrets:

| Secret | Content |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 quantumlab-upload.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | store password |
| `ANDROID_KEY_ALIAS` | `quantumlab` |
| `ANDROID_KEY_PASSWORD` | key password |

Increment `quantumlab.versionCode` in `android/gradle.properties` for every upload.

## 5. Backend configuration for subscriptions

Add these environment variables to the deployed Next.js app:

```bash
# Google Play Developer API service account (JSON, single line or with \n escapes)
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON={"type":"service_account","client_email":"…","private_key":"-----BEGIN PRIVATE KEY-----\n…"}
# or, split form:
GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL=…
GOOGLE_PLAY_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n…"

NEXT_PUBLIC_ANDROID_PACKAGE_NAME=com.quantumlab.simulator
```

Create the service account in Google Cloud, enable **Google Play Android Developer
API**, then in Play Console → *Users and permissions* invite the service-account
email with **View financial data** + **Manage orders/subscriptions** (read is enough
for verification; the acknowledgement call needs order management).

### Subscription products (must match `src/lib/billing.ts` exactly)

| Product ID | Base plan | Type | Price (suggested) |
| --- | --- | --- | --- |
| `quantumlab_premium_monthly` | `monthly` | Auto-renewing subscription | €4.99 / month |
| `quantumlab_premium_yearly` | `yearly` | Auto-renewing subscription | €39.99 / year |

The billing flow requires an **offer token**; `BillingBridge` uses the first offer of
the product's base plan, so keep at least one active offer per base plan (the default).

### Real-time Developer Notifications (renewals / cancellations / refunds)

1. Play Console → *Monetisation setup* → *Real-time developer notifications* → set the
   Pub/Sub topic, e.g. `projects/<project>/topics/play-subscriptions`.
2. Create a Pub/Sub **push** subscription pointing to
   `https://<your-domain>/api/billing/rtdn`.
3. `POST /api/billing/rtdn` decodes the notification and **re-verifies the purchase
   with Google** before changing any subscription row or the user's plan.

### Development / QA verification without real payments

```bash
BILLING_TEST_MODE=1
BILLING_TEST_SECRET=<at least 16 random characters>
```

With those set, `POST /api/billing/sandbox-token` mints an HMAC-SHA256-signed token and
the normal `/api/billing/verify` pipeline validates it (signature, product, expiry).
This is a QA path only — leave it off in production. **Without either Google
credentials or the sandbox mode the server answers `503 BILLING_NOT_CONFIGURED` and
Premium stays off**, by design.

## 6. Play Console setup

1. **Create app** — name `QuantumLab`, default language English, *App*, *Free* (the app
   itself is free; subscriptions are in-app purchases).
2. **App content**
   - Privacy policy URL: `https://<your-domain>/privacy`
   - Ads: **No ads**
   - App access: no restricted areas (an account is optional for the free simulator).
   - Content rating questionnaire: *Education*, no violence/sex/gambling/drugs, no
     user-generated content sharing → expect *Everyone*.
   - Target audience: 13+ (not primarily child-directed).
   - Data safety: see the table in `docs/PLAY_STORE_LISTING.md`.
   - News app: no. COVID-19: no. Financial features: no.
3. **Store listing** — copy from `docs/PLAY_STORE_LISTING.md`; upload the icon, the
   feature graphic and at least 4 phone screenshots (see §7).
4. **Monetisation → Subscriptions** — create the two products from §5, add the base
   plans, set prices, activate.
5. **Testing**
   - *Internal testing*: upload `app-release.aab`, add your Google account as a license
     tester, install from the opt-in URL, then test purchase / restore / cancel.
   - *Closed testing* (optional) → *Production* when the pre-launch report is clean.
6. **Release** — upload the AAB, review the pre-launch report, roll out (staged 20% →
   100%).

## 7. Screenshots

Play requires 2–8 phone screenshots (16:9 or 9:16, min 1080 px on the short side,
24-bit PNG/JPEG). The Android app renders the web app in a WebView, so real browser
captures at phone dimensions are authentic screenshots:

```bash
npm i -D playwright && npx playwright install chromium
BASE_URL=https://your-domain.example \
QLAB_EMAIL=demo@example.com QLAB_PASSWORD=demo1234 \
node scripts/capture-screenshots.mjs
# → play-store/screenshots/phone-01-landing.png … (1080×1920)
```

The script opens the real pages, presses **Run** in the workbench and screenshots the
result. Capture the signed-in dashboard shot too by supplying the demo credentials.
Cross-check on at least three emulator sizes (Pixel 4a, Pixel 8 Pro, 7" tablet) with
`adb shell wm size` / Android Studio device definitions before shipping.

## 8. Policy compliance checklist

- [x] Target SDK 35 (meets the current Play requirement)
- [x] Only `INTERNET`, `ACCESS_NETWORK_STATE`, `BILLING` permissions
- [x] No cleartext traffic in release (`network_security_config.xml`)
- [x] No ads, no analytics SDK, no tracking libraries
- [x] Play Billing Library 7.1.1, no external payment links, no off-Play purchases
- [x] Purchases are verified server-side and acknowledged by the server
- [x] Restore purchases supported (`queryPurchases`)
- [x] Subscription price and billing period shown before purchase (Pricing screen)
- [x] Privacy policy URL published in-app and in the listing
- [x] Data safety form consistent with the app's actual data usage
- [x] No user-generated content, no social features
- [ ] Your own upload key (see §2)
- [ ] Your own service-account credentials for billing verification (see §5)

## 9. Optional: install the APK directly on a device

```bash
adb install -r play-store/artifacts/quantumlab-1.0.0-release.apk
adb logcat -s QuantumLab QuantumLabBilling
```

The release APK is signed with the demo key and points at
`https://quantumlab.app`; rebuild with `-Pquantumlab.webAppUrl=` for your own URL, or
use the debug build with `npm run dev` running locally.
