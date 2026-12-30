# QuantumLab Privacy Policy

_Last updated: 1 January 2026 · Applies to the QuantumLab web app and the Android app
`com.quantumlab.simulator`._

## What we collect

QuantumLab stores the **email address**, **display name** and a salted scrypt hash of
your **password** that you provide when creating an account. Your saved projects
(circuit description, qubit architecture, measurement seed) and simulation run history
are stored so you can reopen them on any device.

## What we do not collect

QuantumLab does not collect location data, contacts, photos, advertising identifiers,
device identifiers or analytics profiles. The Android app requests only the `INTERNET`,
`ACCESS_NETWORK_STATE` and `com.android.vending.BILLING` permissions; the Play Billing
library is used solely to process subscriptions.

## Simulation data

Circuit simulation runs on your device inside the app. When you press "Verify on
server", the circuit description and measurement seed are sent to the QuantumLab
backend, simulated again and stored in your run history. No other data is transmitted.

## Payments

Subscriptions are processed by Google Play Billing. QuantumLab never sees your payment
details. The app receives a purchase token from Google Play and sends it to our server,
which validates it with the Google Play Developer API before enabling Premium.

## Storage and security

Passwords are hashed with scrypt and a unique salt. Sessions use an HttpOnly,
SameSite=Lax cookie whose token is stored only as a SHA-256 hash. Data is transmitted
over HTTPS; cleartext traffic is blocked in the Android release build. You can delete a
project at any time from the dashboard.

## Your rights

You can export or delete your data at any time: delete individual projects from the
dashboard, or request full account deletion by email. Requests are handled within
30 days.

## Children

QuantumLab is an educational tool and does not knowingly collect personal information
from children under 13. The app contains no advertising and no social features.

## Contact

privacy@quantumlab.app

---

### Play Console "Data safety" mapping

| Data type | Collected | Shared | Purpose |
| --- | --- | --- | --- |
| Email address | Yes | No | Account management, app functionality |
| Name (display name, optional) | Yes | No | Account management |
| User IDs (internal account id) | Yes | No | App functionality |
| Financial info | No (Google Play processes payments) | No | — |
| Location, contacts, photos, health, messages, files | No | No | — |
| App activity / analytics | No | No | — |
| Device or other IDs | No | No | — |

All collected data is encrypted in transit. Users can request deletion at any time.
