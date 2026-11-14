# FidgetSense companion app: handoff summary

Context for continuing this work in Claude Code. Written 5 Nov 2026, updated 12 Nov 2026 with the Bluetooth plan and ticket progress.

## Project

Undergraduate Computer Engineering thesis (Lyceum of the Philippines University – Cavite): **Smart Tactile Fidget Device with Embedded Keystroke Dynamics Sensing** for stress detection in adults with ADHD. An ESP32 handheld device with six mechanical keys measures **click frequency (CF)** and **inter-press interval (IPI)** in 5-second epochs and sends feature vectors over BLE to a companion Android app. The app classifies stress and shows it to the user. The app's name is **FidgetSense**.

Sources used: the manuscript `Smart-Tactile-Fidget-Device-REVISED-3-21.docx`, and the hardware docs in Google Drive folder "FidgetSense Docs" (`COMPONENTS.md`, `UPDATED_COMPONENTS.md` dated 22 Oct 2026, `WIRING.md`, PCB and schematic PDFs).

## Decisions made

| Topic | Decision |
| --- | --- |
| Framework | **Expo (React Native) + TypeScript**, built for Android. iPhone is enabled only for previewing the UI in Expo Go. The team knows some React from web work. Flutter, which the manuscript names, was dropped. Native Kotlin was also considered. |
| Stress labels | **Two labels: Relaxed / Stressed** (the manuscript had three; it needs revising) |
| Training data collection | Over **USB serial to a laptop**: firmware "study mode" prints raw keypress timestamps plus the 5 s feature vectors, and a Python logger tags each phase. The app is **not** a data collection tool. |
| Backend / login | None. No accounts, no cloud. A login screen was considered and rejected. |
| Pairing (Step 2) | **Changed 14 Nov 2026:** the app **scans** for nearby devices advertising the FidgetSense service, and Android shows its own pair prompt on first read. `react-native-ble-plx` can't list devices paired in Android settings. The firmware still needs bonding. |
| Development build | **EAS**, `development` profile in `eas.json`, Android package `com.fidgetsense.app`. |
| Bluetooth timing | Built **after tickets 3–6**, as tickets B1–B3. Tickets 3–6 stay on the simulated device. |
| Bluetooth platform | **Android only.** iPhone is enabled only for trying the UI. |
| Firmware | Tracked **separately** from the app tickets. The device computes the epoch values; USB study mode stays. |
| Bluetooth protocol | Frozen in **`docs/ble-protocol.md`**: the 20-byte payload, naming, gaps, restarts and reconnecting. |
| Recording | Only while the app is **open with the screen on**. Background recording is out of scope and a limitation for the paper. |
| UI design | The Figma Make project is the **wireframe**. The visual design is in `DESIGN.md`. |
| Figma brief vs handoff | **The handoff wins** (decided 13 Nov 2026): CF-ratio gauge and two labels. No 0–100 score, no three stages, no patient code. |
| % time Relaxed | **Relaxed epochs ÷ labelled epochs**, leaving out calibration and gaps. Pooled across sessions on Log. |
| Predominant label | Relaxed or Stressed by majority of labelled epochs; **Mixed** on an exact tie; **Calibration only** when there are no labelled epochs (sessions of 30–60 s are kept). |
| Low baseline | Minimum **20 clicks/min**. Below that, calibration continues and the screen asks the user to keep clicking. |
| Gauge during calibration | **Empty**, with "Calibrating…" and a 60 s countdown. |
| Classifier tests | **Seam 2 adopted**: contract tests on the `Classifier` interface, so the Random Forest can replace the 1.5× rule safely. |

## Current scope: UI-only MVP (Step 1), for a progress check

- Screens only, viewed in a **laptop browser** (`npx expo start --web`) or on a phone in **Expo Go**. No real BLE, no ML. On the home Wi-Fi the phone can't reach the laptop; use the phone's hotspot and set `REACT_NATIVE_PACKAGER_HOSTNAME` to the laptop's Wi-Fi address.
- A **simulated device** emits a feature vector every 5 s and includes one staged disconnect.
- **No sample data.** Log and Export show real sessions only, with empty states when there are none.
- **No demo speed-up control.** Sessions run in real time.
- **Sessions are in memory only.** A page refresh clears them (the user declined local storage).
- **Connect screen:** "Turn on Bluetooth and your FidgetSense…", an Open Bluetooth settings button (Android only), and the devices found nearby. The simulator always appears; real devices appear on Android development builds.
- **Session lifecycle:** starts automatically on connect. Ends on disconnect **or** when the user taps End session. Sessions under 30 s are discarded.
- **Provisional rule** (behind a `Classifier` interface so the Random Forest can replace it later):
  1. First 60 s = baseline; the label shows "Calibrating…".
  2. After that, epoch CF ÷ baseline CF of 1.5× or more = Stressed, otherwise Relaxed.
  3. "Provisional — not a trained model" is always shown on Monitor. The 1.5× threshold is arbitrary.
- **Monitor screen:** gauge of current CF relative to baseline (range 0–3×, Stressed zone marked from 1.5×). Below it: the label with an icon and text (not colour alone), CF in clicks/min, average IPI, total clicks, a live CF line graph, and connection status. Shows "—" when an epoch has fewer than 2 presses.
- **Sessions screen:** summary cards (session count, % time Relaxed) and a history list (date, start, duration, average IPI, total clicks, predominant label).
- **Share screen:** placeholder report with session ID, a **random device label** (not the BT MAC), duration, predominant label, a stress timeline and a CF bar graph, plus an inert Share report button.
- The simulator should include a stretch of elevated CF so both labels appear.

## Data contract

All screens read from one `DataSource` interface that emits, every 5 s:
`{ epochSeq, meanCF (clicks/s), meanIPI_ms, ipiSD_ms, ipiCV }`

Step 2 BLE payload (frozen, not yet built): one custom service, one notify characteristic, 20 bytes little-endian:
`uint32 epoch_seq | float32 mean_CF | float32 mean_IPI_ms | float32 IPI_SD_ms | float32 IPI_CV`. IPI fields are NaN when undefined. It fits the default BLE 4.2 packet with no MTU negotiation. The full spec, including how the app handles gaps and restarts, is in `docs/ble-protocol.md`.

## Stack

| Need | Pick |
| --- | --- |
| Navigation | Expo Router, bottom tabs |
| State | React `useState` / `useContext` (Zustand only if Context gets messy) |
| Charts | `react-native-svg` (included in Expo Go) for the live graph; plain React Native views for the report charts. `react-native-gifted-charts` was not needed. |
| Tests | Jest + `jest-expo` + React Native Testing Library, via `expo-router/testing-library` |
| Step 2 | `react-native-ble-plx` + config plugin, `expo-sqlite`, `expo-print` + `expo-sharing`, `expo-keep-awake`; RF exported from scikit-learn as JSON trees and run by a small TypeScript evaluator |

Note: `flutter_blue_plus` changed to a licence requiring payment for for-profit use. That was one reason not to use Flutter; it no longer matters now that the app uses Expo.

## Test seam

**Seam 1 (agreed by default):** render the whole app with `renderRouter('./src/app')`, inject a **scripted data source** and a **controllable clock**, and assert only what the user sees. **Seam 2 (adopted 13 Nov 2026)** is a contract test on `Classifier`, built in ticket 4, which checks that the Random Forest can replace the 1.5× rule in Step 2.

## Tickets (approved 12 Nov 2026)

### Step 1: UI-only MVP on the simulated device

1. **App shell running in the browser.** Blocked by: none. **DONE.**
2. **Connect + live readings.** Blocked by: 1. Connect screen, simulated device, `DataSource`, the scripted test source; Monitor shows status, CF, IPI, total clicks, and "—". **DONE.**
3. **Sessions: start / end / discard / review.** Blocked by: 2. A session starts on connect and ends on disconnect or End session, with no reconnecting yet. Sessions under 30 s are discarded. **Save each epoch's `epoch_seq`** with the session so B2 can find gaps. Real sessions replace the sample data on Log. **DONE.**
4. **Provisional Relaxed/Stressed rule.** Blocked by: 3. Calibrating with a countdown and the 20 clicks/min minimum baseline, the 1.5× rule behind a `Classifier` interface with contract tests, icon + text label, provisional tag, gauge (empty while calibrating); predominant label (incl. Mixed and Calibration only) and % Relaxed on Sessions. **DONE.**
5. **Live CF graph on Monitor.** Blocked by: 2. **DONE.**
6. **Share placeholder report.** Blocked by: 1. Built from a real session instead of sample data; the Share report button stays inert. **DONE.**

None of tickets 3–6 includes sending data from the ESP32.

### Step 2: real Bluetooth, Android only

- **B1. Development build and pairing.** Blocked by: 6. An EAS development build (Expo Go can't load `react-native-ble-plx`), Android Bluetooth permissions, the real paired-device list filtered to `FidgetSense…`, and a working Open Bluetooth settings button. **DONE in code (scanning instead of a paired list); the EAS build and a phone test are still to do.** To make the development build: `npx eas-cli@latest login`, then `npx eas-cli@latest build --profile development --platform android`, and install the APK from the link EAS gives. Then run `npx expo start` and open the project in that app instead of Expo Go.
- **B2. Real data.** Blocked by: B1. A Bluetooth `DataSource` that replaces the simulator: decodes the 20-byte payload, treats NaN as no IPI, timestamps with the phone's clock, records gaps and device restarts. Tested with decoder unit tests, then nRF Connect on a second phone, then the real ESP32. **DONE in code, with decoder and adapter tests;** nRF Connect and ESP32 testing still to do. Android pairs on the first read; the app retries that read up to 5 times, 2 s apart, while the pair prompt is showing.
- **B3. Reconnecting.** Blocked by: B2. Retry for 30 s after a drop and keep the same session if it reconnects.

The firmware side (Bluetooth service, bonding, payload, naming, debounce) is tracked separately and follows `docs/ble-protocol.md`.

No issue tracker is configured. Publishing tickets needs `/setup-matt-pocock-skills` first.

## Repo status (tickets 1–6 done: Step 1 complete)

On GitHub as the private repo `Migspajela23/fidgetsense`, branch `main`.

- Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, expo-router 58.
- Screens: Connect, Monitor (Live), Sessions (Log) and Share (Export), plus the launch notice. Log and Export show real sessions; tapping a session in Log opens its report.
- Structure, data shapes, requirements, design and working rules are in `ARCHITECTURE.md`, `SCHEMA.md`, `PRD.md`, `DESIGN.md` and `RULES.md`.
- `npm test` (50 tests), `npm run typecheck` and `npm run lint` pass, and the web, Android and iOS bundles build.
- Expo's template LICENSE was removed. `AGENTS.md` (Expo's agent guidance) and `.claude/settings.json` are kept.

Gotchas found:

- `renderRouter` and `fireEvent.press` are **async**, so `await` them.
- Bottom tabs have accessibility role `button`, labelled `"<Label>, tab, n of m"`. The hidden Connect tab counts in `m`.
- Hiding a tab with `href: null` makes a `<Redirect>` to it loop forever; hide it with `tabBarItemStyle: { display: 'none' }`.
- TypeScript 6 doesn't load `@types/*` automatically, so tsconfig sets `"types": ["jest"]`.
- `expo-font` and `expo-asset` must be direct dependencies, or Jest fails on vector icons.
- On restricted networks `npx expo install` can't reach Expo's version API, so prefix it with `EXPO_OFFLINE=1`.
- Lint rule `react/display-name`: return named functions from icon factories.

## Hardware facts that affect the app

- ESP32-WROOM-32 30-pin dev board, **BLE 4.2 only**. Six Gateron keys on GPIO 27, 33, 32, 34, 25, 26.
- **No LEDs or display**, so the phone is the only feedback.
- **No battery-voltage sensing**, so the app can't show device battery.
- 1S 3000 mAh LiPo, TP4056 charger and MT3608 boost. **Device must be off while charging.**
- The 1 nF capacitors don't debounce the keys, so **debounce is in firmware**. The lockout window sets the minimum measurable IPI.

## Docs created (claude.ai)

- Design doc: https://claude.ai/artifact/Gs8S96BNDEMnnobUPrR7S1 (the user approved it implicitly by asking for the boilerplate)
- Paper revision list (18 passages): https://claude.ai/artifact/79a8kNcBxymm3xw4KVbgpL. It covers the two-label change, Flutter → Expo, hardware specs (5000 → 3000 mAh, dev board instead of custom PCB, inconsistent enclosure sizes), the BLE 4.2 claim, the unachievable 10 µA deep-sleep claim, "secure connection", the device ID in "anonymized" reports, and the missing debounce window.

## Open items

- Answer the Random Forest questions: keep RF with logistic regression and 1.5× rule baselines, leave-one-participant-out evaluation, baseline-relative features, one offline-trained model in the app, and study size.
- Confirm the epoch labelling plan: baseline phase = Relaxed, both stress-induction phases = Stressed, VAS used only as a check.
- Make the EAS development build and test B1 on a phone: scanning, the permission prompts, Bluetooth off, and the settings button.
- Assign the Bluetooth service and characteristic UUIDs, and the firmware debounce window.
- Revisit the low-baseline rule: after a slow start, the baseline sits just above 20 clicks/min, so normal clicking can then read as Stressed (see `SCHEMA.md`).
- Next: make the development build, then test B1 and B2 with nRF Connect and the flashed ESP32. Then **B3** (reconnecting).

## Working preferences

Honest, direct feedback; flag gaps and inconsistencies explicitly; concise prose; iterate on requests; never fabricate citations, DOIs or specs.
