# Google Play listing content

Copy-paste material for the Play Console store listing. Character limits are in
brackets.

---

## App name [30]
```
QuantumLab: Quantum Simulator
```

## Short description [80]
```
Design quantum computers, build circuits, simulate qubits exactly.
```
(66 characters)

## Full description [4000]

```
QuantumLab turns your device into a real quantum computing laboratory. Design your own virtual quantum computer, wire up circuits with drag and drop, and watch exact quantum states evolve gate by gate.

NOT A DEMO — A REAL SIMULATOR
Every amplitude is computed with a dense statevector engine in double precision. There are no pre-baked animations and no random numbers standing in for physics: probabilities are |α|² of the actual state vector, Bloch vectors come from the reduced density matrix, and entanglement is measured with the von Neumann entropy.

DESIGN YOUR QUANTUM COMPUTER
• Add and remove qubits, drag them around the chip canvas
• Connect qubits with resonators to define your coupling map
• Choose a ring, ladder or grid topology, or build your own
• Two-qubit gates are validated against your architecture — no illegal gates
• Mark qubits as data, ancilla or coupler

BUILD CIRCUITS WITH DRAG AND DROP
• X, Y, Z, Hadamard, S, S†, T, T†, Phase and continuous Rx / Ry / Rz rotations
• CNOT, CZ, Controlled-Phase, SWAP and Toffoli (CCX)
• Mid-circuit measurement with classical feed-forward control
• Move, re-target, parameterise and delete gates at any time

SEE THE QUANTUM STATE
• Full amplitude table with magnitude, phase and probability for every basis state
• Interactive Bloch spheres for every qubit — drag to rotate
• Superposition, interference and entanglement shown numerically, not just described
• Execution trace with a plain-language explanation for every gate

RUN, PAUSE, RESET, MODIFY
Scrub through the execution trace, pause at any gate, reset the simulation, or change the measurement seed to explore different collapse outcomes — reproducibly.

REAL QUANTUM ALGORITHMS
• Grover's search with the exact analytical success probability
• Shor's algorithm for N = 15 using an exact modular-exponentiation oracle, full continued-fraction post-processing and factor recovery
• Quantum teleportation with real mid-circuit measurement and feed-forward corrections
• Quantum Fourier Transform, GHZ states and Bell pairs

PROVEN ACCURACY
A built-in verification suite runs 31 mathematical checks: gate identities (X² = H² = I, HZH = X, T² = S), CNOT/SWAP/Toffoli truth tables, Grover's sin²((2k+1)θ) law, QFT-inverse round trips, unit-fidelity teleportation across every measurement branch, unitarity of the Shor oracle, and Bloch-sphere geometry. You can run the suite yourself from the Diagnostics screen.

CLOUD PROJECTS AND ACCOUNTS
Create an account to save your quantum computers to the cloud, reopen them on any device and keep your simulation history. Free accounts store 5 projects.

FREE AND PREMIUM
The free plan includes 6-qubit circuits, the full gate library, Bloch spheres, the execution trace and all basic algorithms. Premium raises the limits to 12 qubits and 600 gates, unlocks the exact Shor oracle, server-side run history, report export and 500 cloud projects. Subscriptions are handled by Google Play Billing and can be cancelled at any time in the Play Store.

WHO IS IT FOR?
Students learning quantum computing, lecturers preparing demonstrations, engineers prototyping circuits before touching real hardware — and anyone who wants to see what a quantum computer actually does.

Privacy: https://quantumlab.app/privacy
```

## Category and tags

- **Category:** Education (alternative: Tools)
- **Tags:** quantum computing, physics, simulator, education, circuits, algorithms
- **Contact email:** support@quantumlab.app
- **Website:** https://quantumlab.app
- **Privacy policy:** https://quantumlab.app/privacy

## Graphics inventory

| Asset | Requirement | File |
| --- | --- | --- |
| App icon | 512×512 PNG, 32-bit | `play-store/assets/icon-1024.png` (Play resizes) and `public/brand/icon-512.png` |
| Feature graphic | 1024×500 PNG/JPEG, no alpha | `play-store/assets/feature-graphic-1024x500.png` |
| Phone screenshots | 2–8, 16:9 or 9:16, min 1080 px short side | capture with `scripts/capture-screenshots.mjs` → `play-store/screenshots/` |
| Tablet screenshots (optional) | same rules, 7"/10" | same script with a tablet viewport |

Suggested screenshot order (highest impact first):
1. Workbench with the Grover circuit running (circuit grid + Bloch spheres)
2. State panel: amplitudes, probabilities and entanglement entropy
3. Shor's algorithm walkthrough with the live exact results
4. Architecture designer: drag-and-drop qubits and resonators
5. Execution trace with step-by-step explanations
6. Diagnostics: 31/31 mathematical checks passing
7. Plans and subscription screen

Add short captions in your store listing text; do not overlay fake UI.

## Data safety form answers

| Question | Answer |
| --- | --- |
| Does the app collect or share any of the required user data types? | **Yes** — collected, not shared |
| Data types collected | **Email address** (account management), **Name** (optional display name), **User IDs** (account identifier) |
| Data collected: is it shared with third parties? | **No** |
| Is all of the user data encrypted in transit? | **Yes** (HTTPS only; cleartext blocked in release) |
| Can users request that their data be deleted? | **Yes** — delete projects in the app, or request account deletion (privacy@quantumlab.app) |
| Purpose of collection | App functionality (accounts, cloud project saving, subscription entitlement), Account management |
| Financial info | **Not collected by the app** — Google Play processes payments; the app only receives a purchase token |
| Location, contacts, photos, health, messages, files | **Not collected** |
| App activity (page views, in-app search history) | **Not collected** (no analytics SDK) |
| Device or other IDs | **Not collected** |
| Data deletion request URL | https://quantumlab.app/privacy |

## Content rating questionnaire (expected result: Everyone)

| Question | Answer |
| --- | --- |
| Violence, blood, sexual content, nudity, profanity | No |
| Controlled substances, gambling, alcohol, tobacco | No |
| Simulated gambling, real-money gambling | No |
| User-generated content / social features / chat | No |
| Shares user location | No |
| Digital purchases | **Yes** (subscriptions) — declare "In-app purchases" in the listing |
| Is the app a news app? | No |

## App access instructions (for Play reviewers)

The simulator works without an account. For the subscription and cloud features a
reviewer can create a free account in-app (email + password, no verification) or use
the test credentials you provide in *App access → Instructions*. Sandbox billing is
only enabled on staging builds, never in production.

## What's new (release notes, [500])

```
First release.
• Exact statevector simulator for up to 12 qubits
• Drag-and-drop circuit editor with 18 gate types
• Architecture designer with coupling maps
• Bloch spheres, amplitudes, phases and entanglement entropy
• Grover, Shor (N = 15), teleportation, QFT and GHZ examples
• Step-by-step execution trace with explanations
• Cloud projects and secured accounts
• Premium subscriptions through Google Play Billing
```
