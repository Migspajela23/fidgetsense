# FidgetSense companion app: handoff summary

Context for continuing this work in Claude Code. Written 5 Nov 2026.

## Project

Undergraduate Computer Engineering thesis (Lyceum of the Philippines University – Cavite): **Smart Tactile Fidget Device with Embedded Keystroke Dynamics Sensing** for stress detection in adults with ADHD. An ESP32 handheld device with six mechanical keys measures **click frequency (CF)** and **inter-press interval (IPI)** in 5-second epochs and sends feature vectors over BLE to a companion Android app. The app classifies stress and shows it to the user. The app's name is **FidgetSense**.

Sources used: the manuscript `Smart-Tactile-Fidget-Device-REVISED-3-21.docx`, and the hardware docs in Google Drive folder "FidgetSense Docs" (`COMPONENTS.md`, `UPDATED_COMPONENTS.md` dated 22 Oct 2026, `WIRING.md`, PCB and schematic PDFs).

## Decisions made

| Topic | Decision |
| --- | --- |
| Framework | **Expo (React Native) + TypeScript**, Android only. The team knows some React from web work. Flutter, which the manuscript names, was dropped. Native Kotlin was also considered. |
| Stress labels | **Two labels: Relaxed / Stressed** (the manuscript had three; it needs revising) |
| Training data collection | Over **USB serial to a laptop**: firmware "study mode" prints raw keypress timestamps plus the 5 s feature vectors, and a Python logger tags each phase. The app is **not** a data collection tool. |
| Backend / login | None. No accounts, no cloud. A login screen was considered and rejected. |
| Pairing (Step 2) | Through **Android Bluetooth Settings**, so the firmware must enable BLE security/bonding |

## Current scope: UI-only MVP (Step 1), for a progress check

- Screens only, viewed in a **laptop browser** (`npx expo start --web`). No real BLE, no ML.
- A **simulated device** emits a feature vector every 5 s and includes one staged disconnect.
- **No seeded past sessions.** The Sessions empty state reads "No sessions yet."
- **No demo speed-up control.** Sessions run in real time.
- **Sessions are in memory only.** A page refresh clears them (the user declined local storage).
- **Connect screen:** "Pair FidgetSense in Bluetooth settings first", an Open Bluetooth settings button (no-op on web), and a list of paired devices (simulated).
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

Step 2 BLE payload (agreed, not yet built): one custom service, one notify characteristic, 20 bytes little-endian:
`uint32 epoch_seq | float32 mean_CF | float32 mean_IPI_ms | float32 IPI_SD_ms | float32 IPI_CV`. IPI fields are NaN when undefined. It fits the default BLE 4.2 packet with no MTU negotiation.

## Stack

| Need | Pick |
| --- | --- |
| Navigation | Expo Router, bottom tabs |
| State | React `useState` / `useContext` (Zustand only if Context gets messy) |
| Charts | `react-native-gifted-charts` (not installed yet) |
| Tests | Jest + `jest-expo` + React Native Testing Library, via `expo-router/testing-library` |
| Step 2 | `react-native-ble-plx` + config plugin, `expo-sqlite`, `expo-print` + `expo-sharing`, `expo-keep-awake`; RF exported from scikit-learn as JSON trees and run by a small TypeScript evaluator |

Note: `flutter_blue_plus` changed to a licence requiring payment for for-profit use. That was one reason not to use Flutter; it no longer matters now that the app uses Expo.

## Test seam

**Seam 1 (agreed by default):** render the whole app with `renderRouter('./src/app')`, inject a **scripted data source** and a **controllable clock**, and assert only what the user sees. Optional Seam 2 is a contract test on `Classifier`, which would check the Random Forest swap in Step 2. The user hasn't decided on it yet.

## Tickets (the user hasn't approved the breakdown yet)

1. **App shell running in the browser.** Blocked by: none. **DONE.**
2. **Connect + live readings.** Blocked by: 1. Connect screen, simulated device, `DataSource`, the scripted test source; Monitor shows status, CF, IPI, total clicks, and "—".
3. **Sessions: start / end / discard / review.** Blocked by: 2.
4. **Provisional Relaxed/Stressed rule.** Blocked by: 3. Calibrating, the 1.5× rule, icon + text label, provisional tag, gauge; predominant label and % Relaxed on Sessions.
5. **Live CF graph on Monitor.** Blocked by: 2.
6. **Share placeholder report.** Blocked by: 1.

No issue tracker is configured. Publishing tickets needs `/setup-matt-pocock-skills` first.

## Repo status (ticket 1 done)

Delivered as `fidgetsense.zip`. It has git history: Expo's initial commit plus "App shell: Expo Router tabs, Jest + RNTL, web build".

- Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, expo-router 58.
- `src/app/_layout.tsx` (Tabs with Ionicons), `index.tsx` (Monitor), `sessions.tsx`, `share.tsx`; `src/components/ScreenStub.tsx`; `__tests__/app.test.tsx` (3 passing tests).
- `npm test`, `npm run typecheck` and `npm run lint` all pass, and `expo export --platform web` builds.
- Expo's template LICENSE was removed. `AGENTS.md` (Expo's agent guidance) and `.claude/settings.json` are kept.

Gotchas found:

- `renderRouter` and `fireEvent.press` are **async**, so `await` them.
- Bottom tabs have accessibility role `button`, labelled `"<Name>, tab, n of 3"`.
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

- Approve the ticket breakdown.
- Decide whether to add Seam 2 (`Classifier` contract tests).
- Confirm the epoch labelling plan: baseline phase = Relaxed, both stress-induction phases = Stressed, VAS used only as a check.
- Next build step: **ticket 2**.

## Working preferences

Honest, direct feedback; flag gaps and inconsistencies explicitly; concise prose; iterate on requests; never fabricate citations, DOIs or specs.
