# QuantumLab architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│ Android app (android/)                                               │
│  MainActivity.java  →  WebView (HTTPS, own origin only)              │
│  BillingBridge.java →  Google Play Billing 7.1.1 ⇄ window.QuantumLab │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTPS
┌───────────────────────────────▼──────────────────────────────────────┐
│ Next.js 16 App Router (src/app)                                      │
│  /            landing            /lab        workbench (SSR + client)│
│  /dashboard   projects, plan     /algorithms catalogue + walkthroughs│
│  /diagnostics engine test suite  /pricing    plans + billing panel   │
│  /api/auth/*  /api/projects/*    /api/simulate  /api/billing/*       │
│  /api/engine-tests   /api/health                                     │
└───────────────┬──────────────────────────────┬───────────────────────┘
                │ Drizzle ORM                  │ Google Play Developer API
        ┌───────▼────────┐              ┌──────▼──────────┐
        │ PostgreSQL     │              │ oauth2 /         │
        │ users, sessions│              │ androidpublisher │
        │ projects       │              └─────────────────┘
        │ subscriptions  │
        │ purchase_events│
        │ simulation_runs│
        └────────────────┘
```

## Simulation engine (`src/lib/quantum/`)

| File | Responsibility |
| --- | --- |
| `complex.ts` | Complex helpers, formatting, deterministic PRNG (mulberry32) |
| `gates.ts` | 18 gate definitions, 2×2 matrices, parameter specs, labels |
| `statevector.ts` | Dense statevector: apply single/controlled/permutation gates, probabilities, partial trace, Bloch vectors, entropy, projective collapse |
| `circuit.ts` | Circuit/architecture data model, validation, coupling checks, serialization, classical-register compaction |
| `simulate.ts` | Execution driver: gate scheduling, mid-circuit measurement, feed-forward conditions, step trace, explanations, serialization |
| `algorithms.ts` | Circuit builders (Grover, Shor, teleportation, QFT, GHZ, Bell), QFT decomposition, Shor post-processing, analysis reports |
| `selftest.ts` | 31 mathematical verification checks |

### Conventions

- Qubit `0` is the **most significant bit** of the basis index, so `|q0 q1 … qn⟩`
  reads left to right and index `i` has the binary form of the amplitudes row.
- Real and imaginary parts live in separate `Float64Array`s of length `2ⁿ`.
- Single-qubit gates are applied to amplitude pairs `(i, i|mask)`; controlled gates add a
  control mask test; `SWAP` exchanges amplitudes; the Shor oracle is an explicit
  permutation `|c,w⟩ → |c, a·w mod N⟩` (`gcd(a,N)=1` guarantees unitarity).
- Measurements collapse and renormalise, and write into an **explicit** classical slot
  (`params.bit`) so feed-forward gates are independent of scheduling order.
- Memory: 16 bytes per amplitude. Free plan caps at 6 qubits (1 KB), Premium at 12
  qubits (64 KB). Step snapshots are bounded by `maxTraceBytes` (4 MB / 32 MB) and
  degrade gracefully (explanations are always complete; snapshots stop).

### Verification (`/api/engine-tests`, `/diagnostics`)

31 checks, all comparing simulated values against closed-form results: normalisation,
probability sum, gate involutions & identities, rotation/Bloch geometry, CNOT/SWAP/
Toffoli/CZ truth tables, Bell and GHZ entanglement entropies, Grover's exact success
probability, QFT↔inverse-QFT round trip and phase law, teleportation fidelity 1 across
all four measurement branches, Shor's 25 % peaks on `v ∈ {0,4,8,12}` and factor recovery
across 24 seeds, measurement statistics, seeded reproducibility and a 10-qubit GHZ
scaling run.

## Data model (`src/db/schema.ts`)

| Table | Purpose |
| --- | --- |
| `users` | email, scrypt hash + salt, display name, plan, plan expiry |
| `sessions` | SHA-256 of the session token, user id, UA, expiry |
| `projects` | name, qubits, architecture JSONB, circuit JSONB, algorithm key, measurement seed |
| `subscriptions` | verified Play purchases: product, token, order, expiry, raw response |
| `purchase_events` | audit trail of every verification attempt and RTDN |
| `simulation_runs` | server-side runs (plan-limits applied, trimmed to plan history size) |

## Security

- **Passwords**: scrypt (N=16384 default) with a 16-byte random per-user salt, 64-byte
  derived key, compared with `timingSafeEqual`.
- **Sessions**: random UUID + 32-byte token, stored only as SHA-256; HttpOnly,
  SameSite=Lax, Secure in production, 30-day expiry; login timing is uniform for
  unknown emails.
- **Rate limiting** on signup/login per IP (+ per email).
- **Authorisation**: every project/simulation query is filtered by `user_id`; unknown
  ids return 404 rather than leaking existence.
- **Input validation**: circuits are re-parsed and clamped (`normalizeCircuit`,
  `normalizeArchitecture`), gate arity/qubits checked, JSON bodies limited to 2 MB.
- **Plan enforcement** happens server-side (`/api/simulate`, `/api/projects`) and in the
  UI. Premium is only ever set by `/api/billing/verify` after a cryptographic
  verification, and downgraded by RTDN or when the expiry passes.
- **Android**: HTTPS-only (`network_security_config`), navigation restricted to the
  app origin (other links open externally), no file access, backup rules exclude
  WebView cookies, R8 keep rules for the JS bridge.

## Extension points

- New gate: add to `GateType` + `GATE_DEFINITIONS` in `gates.ts`, handle in
  `singleQubitMatrix` or `applyGateOp`, add an `explain` branch, add to `PALETTE_ORDER`.
- New algorithm: add a builder in `algorithms.ts` + an `ALGORITHMS` entry with
  `narrative` and `analyze`; it appears in the library and the workbench automatically.
- New plan/limit: edit `src/lib/plans.ts`; every limit is read from there.
- New billing provider: implement `verifyPurchase` in `src/lib/billing.ts`.
