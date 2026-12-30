# QuantumLab — Virtual Quantum Computer Simulator

A production-ready virtual quantum computer lab: design quantum hardware, build circuits
with drag and drop, and run **exact statevector simulations** with amplitudes, Bloch
spheres, entanglement entropy and real Shor / Grover / teleportation experiments.

- **Web app + backend:** Next.js 16 (App Router), PostgreSQL + Drizzle ORM, Tailwind CSS 4
- **Simulation engine:** dense statevector, Float64 real/imag split, 18 gate types, up to 12 qubits
- **Android app:** native WebView shell + Google Play Billing 7.1.1 (`android/`)
- **Release artifacts:** signed AAB + APK in `play-store/artifacts/`

---

## 1. Features

**Quantum computer designer** — add/remove qubits, drag them on the chip canvas, wire
resonators between them, pick ring / ladder / grid topologies, tag qubits as data,
ancilla or coupler. Two-qubit gates are validated against the coupling map.

**Circuit editor** — drag gates from the palette onto the grid (pointer events, so it
works with touch), tap-to-arm then tap-to-place, move gates, re-target qubits, edit
parameters with sliders or π-fraction presets, delete, clear. Gates: `X Y Z H S S† T T†
Phase Rx Ry Rz CNOT CZ CP SWAP Toffoli MEASURE` + the Shor modular-multiplication oracle.

**Exact simulation** — probabilities are |α|² of the real state vector; Bloch vectors
from the reduced density matrix (partial trace); entanglement from von Neumann entropy;
mid-circuit measurement collapses and renormalises with a seeded PRNG so runs are
reproducible; feed-forward gates act on measured classical bits.

**Run / pause / reset / modify** — step through the execution trace, play it, jump to
the final state, reset, change the measurement seed, reset the circuit, save/reopen.

**Algorithm library** — Bell, GHZ, Grover (N = 8, exact sin²(5θ) = 94.53 %), QFT,
teleportation (fidelity 1 in every branch), Shor N = 15 with an exact modular
exponentiation oracle and continued-fraction post-processing.

**Accounts & cloud projects** — scrypt-hashed passwords, HttpOnly session cookies
(hashed in the DB), per-user projects, dashboard with plan usage, run history.

**Monetisation** — Free vs Premium plans enforced server-side; Google Play Billing in
the Android app; `/api/billing/verify` checks the purchase with the Google Play
Developer API before Premium is granted; RTDN webhook re-verifies renewals,
cancellations and refunds; sandbox verification mode for QA.

**Testing** — 31 mathematical checks accessible at `/diagnostics` and
`GET /api/engine-tests`.

## 2. Quick start (web + backend)

```bash
npm install
# .env
# DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db

npx drizzle-kit push --config drizzle.config.json   # create the tables
npm run dev                                          # http://localhost:3000
```

Validation commands used for this build:

```bash
npx next typegen
npm exec tsc -- --noEmit
npm run build
curl http://localhost:3000/api/engine-tests    # 31/31 checks
```

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | for real billing | Service account with Play Developer API access (or use the split `…_EMAIL` + `…_PRIVATE_KEY` form) |
| `NEXT_PUBLIC_ANDROID_PACKAGE_NAME` | no | defaults to `com.quantumlab.simulator` |
| `BILLING_TEST_MODE` + `BILLING_TEST_SECRET` | QA only | enables HMAC-signed sandbox purchase tokens; leave unset in production |

## 3. Project structure

```
src/
├── app/
│   ├── page.tsx                landing
│   ├── lab/                    workbench (SSR shell + client simulator)
│   ├── algorithms/[key]/       walkthroughs with live exact results
│   ├── dashboard/              projects, plan usage, engine status
│   ├── diagnostics/            31-check verification suite
│   ├── pricing/ login/ signup/ privacy/ terms/
│   └── api/                    auth, projects, simulate, billing, engine-tests, health
├── components/
│   ├── workbench/              Workbench, CircuitEditor, ArchitectureCanvas,
│   │                           BlochSphere, StatePanel, StepTrace
│   ├── AppShell, NavLinks, AuthForm, ProjectList, BillingPanel, CircuitDiagram
├── db/                         Drizzle schema + pooled client
└── lib/
    ├── quantum/                the simulation engine + algorithm catalogue + self-tests
    ├── auth.ts plans.ts billing.ts api.ts
android/                        complete Gradle project (see android/README.md)
play-store/                     icon, feature graphic, signed AAB + APK, checksums
docs/                           ARCHITECTURE, PLAY_STORE_PUBLISHING, PLAY_STORE_LISTING, PRIVACY_POLICY
scripts/capture-screenshots.mjs real Play Store screenshots via Playwright
```

## 4. Android app

```bash
cd android
./gradlew bundleRelease assembleRelease
# → app/build/outputs/bundle/release/app-release.aab
```

Already-built artifacts (signed with a **demo** upload key — replace it before
publishing):

| File | Size |
| --- | --- |
| `play-store/artifacts/quantumlab-1.0.0-release.aab` | 1.7 MB |
| `play-store/artifacts/quantumlab-1.0.0-release.apk` | 1.1 MB |

Publishing steps, Play Console content, data-safety answers and the listing text are in
[`docs/PLAY_STORE_PUBLISHING.md`](docs/PLAY_STORE_PUBLISHING.md) and
[`docs/PLAY_STORE_LISTING.md`](docs/PLAY_STORE_LISTING.md).

## 5. Verification performed in this workspace

| Check | Result |
| --- | --- |
| `npx next typegen` / `tsc --noEmit` / `npm run build` | pass |
| `GET /api/engine-tests` | 31/31 checks pass (~60 ms) |
| Signup → session → `/api/auth/me` | pass |
| Project create / list / fetch | pass |
| `POST /api/simulate` Bell state | norm 1, P(00) = P(11) = 0.5 exactly |
| Free plan, 8-qubit circuit | HTTP 403 `QUBIT_LIMIT` |
| `POST /api/billing/verify` without credentials | HTTP 503, plan stays **free** |
| Sandbox token: tampered signature / wrong product | HTTP 402, plan stays **free** |
| Sandbox token: valid signature | premium activated, 12-qubit simulation allowed |
| 12-qubit simulation (4096 amplitudes) | norm 1, 9.6 ms |
| All page routes (`/`, `/lab`, `/dashboard`, `/algorithms/*`, `/pricing`, `/diagnostics`, `/privacy`, `/terms`) | HTTP 200, no error markers |
| Android `./gradlew bundleRelease assembleRelease` | BUILD SUCCESSFUL, signed AAB + APK |
| Release dex contains the JS billing bridge | confirmed (`QuantumLabBilling`, `__quantumlabOnPurchase`) |

## 6. Honest limitations

1. **Dense statevector scale.** Memory is 16 bytes per amplitude, so 12 qubits is the
   practical ceiling (4096 amplitudes, 64 KB). Larger circuits would need a tensor
   network or a distributed backend; the app does not pretend otherwise — it enforces
   the limit and explains it in `/diagnostics`.
2. **Ideal qubits.** The engine models noiseless, closed-system evolution. There is no
   decoherence, gate error or readout error model, so results are exact mathematics,
   not hardware predictions. This is stated in the Terms and on the algorithm pages.
3. **Screenshots.** Play Store screenshots must be photographs of the real app. This
   workspace has no browser/emulator, so `scripts/capture-screenshots.mjs` is provided
   to capture them from the running deployment; no fake screenshots were generated.
4. **Real payments.** Google Play Billing purchases, subscription product creation,
   service-account credentials and RTDN Pub/Sub setup require the developer's Google
   Play Console account and could not be executed here. The verification code paths,
   signature checks and failure modes were tested with the sandbox verifier and by
   confirming that no credentials ⇒ no Premium.
5. **Demo keystore.** `android/quantumlab-upload.jks` was generated to prove the signed
   release build; generate your own upload key before publishing.
6. **Android device testing.** The project compiles and produces signed artifacts, but
   on-device/emulator UI testing (touch drag-and-drop, WebView rendering, Play Billing
   purchase flow) needs a device with the Play Store and was not possible in this
   environment. Test tracks in Play Console are the recommended next step.
7. **Managed Postgres / hosting.** The app expects `DATABASE_URL`; no migrations beyond
   `drizzle-kit push` are included (no versioned migration files are required for the
   current schema).

## 7. Licence / attribution

Algorithm references: Nielsen & Chuang (2010), Grover (1996), Shor (1997), Bennett et
al. (1993), Coppersmith (1994), Greenberger–Horne–Zeilinger (1989). All citations appear
on the corresponding algorithm pages.
