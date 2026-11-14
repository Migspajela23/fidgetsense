# FidgetSense product requirements

What the app must do, screen by screen, with status. Who it's for and why is in `PRODUCT.md`; how it's built is in `ARCHITECTURE.md`. Status as of 12 Nov 2026.

## Goal

Show an adult with ADHD, while they fidget with the FidgetSense device, whether their clicking looks Relaxed or Stressed, and let them review and share past sessions. FidgetSense is not a diagnostic tool.

## Releases

| Release | Scope | Status |
| --- | --- | --- |
| Step 1: UI MVP | All screens on a simulated device, for the thesis progress check | Done: tickets 1–6 |
| Step 2: real device | Bluetooth (B1–B3), session storage, report export, Random Forest | B1 and B2 built, not yet run on a phone |

## Requirements

Status: **Done**, **Partial**, **To do**. Ticket numbers match `docs/HANDOFF.md`.

### Launch

| ID | Requirement | Status |
| --- | --- | --- |
| L1 | Show a non-diagnostic notice on every launch, dismissed with "I understand & accept" | Done |

### Connect

| ID | Requirement | Status |
| --- | --- | --- |
| C1 | Tell the user to turn on Bluetooth and the device | Done |
| C2 | Open Android Bluetooth settings | Done (Android only; untested on a phone) |
| C3 | Scan for nearby devices advertising the FidgetSense service, named "FidgetSense…", for 15 s, with Scan again | Done; untested on a phone |
| C4 | Say when nothing is found, Bluetooth is off, or permission is refused, with a way to try again | Done |
| C5 | Show progress while connecting, and explain a failed connection | Done |
| C6 | After a disconnect, return here with a notice | Done |

### Live (Monitor)

| ID | Requirement | Status |
| --- | --- | --- |
| M1 | Only reachable while connected | Done |
| M2 | Show connection status and device name | Done |
| M3 | Show CF in clicks/min, average IPI and total clicks, updating every 5 s | Done |
| M4 | Show "—" for IPI when an epoch has fewer than 2 presses | Done |
| M5 | Show "Calibrating…" with a 60 s countdown, then Relaxed or Stressed with an icon and text | Done |
| M6 | Gauge of current CF relative to baseline, 0–3×, Stressed zone from 1.5×. Empty during calibration | Done |
| M10 | If the baseline is under 20 clicks/min, keep calibrating and ask the user to keep clicking | Done |
| M7 | Always show "Provisional — not a trained model" | Done |
| M8 | Live CF graph: last 3 minutes, with the baseline and Stressed lines once calibrated | Done |
| M9 | End session button | Done |

### Sessions

| ID | Requirement | Status |
| --- | --- | --- |
| S1 | A session starts on connect and ends on disconnect or End session | Done |
| S2 | Discard sessions shorter than 30 s, and say so | Done |
| S3 | Keep sessions in memory; a reload clears them | Done |
| S4 | Save each epoch's `epoch_seq` | Done |

### Log

| ID | Requirement | Status |
| --- | --- | --- |
| G1 | Summary: session count and % time Relaxed, counted over labelled epochs (see `SCHEMA.md`) | Done |
| G2 | History: date, start, duration, average IPI, total clicks, predominant label (Relaxed, Stressed, Mixed or Calibration only) | Done |
| G3 | "No sessions yet." when there are none | Done |
| G4 | Tag sample data as "Sample data" until real data exists | Done; no sample data remains |
| G5 | Tapping a session opens its report | Done |

### Export (Share)

| ID | Requirement | Status |
| --- | --- | --- |
| E1 | Report: session ID, date, random device label, duration, predominant label, % time Relaxed. Latest session by default | Done |
| E2 | Stress timeline and CF bar chart: one mark per 5 s up to 3 minutes, then one per minute | Done |
| E3 | State the result is provisional and not diagnostic | Done |
| E4 | Share report button | Partial: inert until Step 2 |
| E5 | Never include the Bluetooth MAC address | Done: the report uses a random label per session |

### Real device (Step 2)

| ID | Requirement | Ticket |
| --- | --- | --- |
| B1 | Development build config, Bluetooth permissions, scanning for real devices, working settings button | Built; the build itself and a phone test are still to do |
| B2 | Read the 20-byte payload, handle NaN, gaps and device restarts; show missed readings and restarts in the report | Built; untested on a phone or with the real device |
| B3 | Reconnect for 30 s and keep the session | B3 |
| B4 | Keep the screen awake while recording | Step 2 |
| B5 | Store sessions on the phone | Step 2 |
| B6 | Export and share the report | Step 2 |
| B7 | Replace the 1.5× rule with the Random Forest | Step 2 |

## Non-functional requirements

- **Privacy:** no accounts, no network calls, nothing leaves the phone except a report the user chooses to share.
- **Accessibility:** stress state never by colour alone; screen readers get one label per reading; touch targets at least 48 tall.
- **Honesty:** the provisional rule is always labelled, and any future sample data must be tagged.
- **Platforms:** Android phones; web for review; iPhone for UI preview only.

## Out of scope

- Login, accounts and cloud sync
- Collecting training data in the app (done over USB study mode)
- Recording in the background or with the screen off
- Device battery level (no hardware sensing)
- Real Bluetooth on iPhone

## Open questions

- The epoch labelling plan for training data.
- B1 build: EAS chosen; needs an Expo account login on the laptop.
- Bluetooth UUIDs and the firmware debounce window.
