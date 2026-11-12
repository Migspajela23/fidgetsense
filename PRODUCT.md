# FidgetSense

Durable product context for design work. Sources: `docs/HANDOFF.md` and the Figma Make design brief. Visual details belong in `DESIGN.md`, not here.

## What it is

FidgetSense is the companion app, built for Android, for a handheld ESP32 fidget device with six mechanical keys. The device measures click frequency (CF) and inter-press interval (IPI) in 5-second epochs and sends them to the phone over BLE. The app classifies stress and shows it to the user.

It is an undergraduate Computer Engineering thesis project at Lyceum of the Philippines University – Cavite: *Smart Tactile Fidget Device with Embedded Keystroke Dynamics Sensing*, for stress detection in adults with ADHD.

## Who it's for

- **Primary user:** an adult with ADHD who uses the device while fidgeting and checks the phone for their current state and past sessions.
- **Report reader:** a clinician or caregiver who receives a session report from the user.
- **Thesis audience:** panel and progress-check reviewers, who currently see the app in a laptop browser with a simulated device.

## Where it's used

- The phone is the only feedback. The device has no LEDs or display.
- The app can't show device battery, because the hardware has no battery-voltage sensing.
- The device must be off while charging.
- The user may be stressed or distracted when they look at the screen.

## Product truths

- **Not a diagnostic tool.** A non-diagnostic notice appears at launch. FidgetSense is for research and informational purposes only.
- **No accounts, no backend, no cloud.** A login screen was considered and rejected.
- **The app is not a data collection tool.** Training data is collected over USB serial to a laptop.
- **Two stress labels:** Relaxed and Stressed.
- **The current rule is provisional.** The first 60 s of a session is a baseline, then an epoch at 1.5× baseline CF or more is Stressed. The 1.5× threshold is arbitrary, and "Provisional — not a trained model" must always be shown on Monitor. A Random Forest replaces the rule later.
- **Reports don't identify the device.** They use a random device label, not the Bluetooth MAC address.
- **Pairing happens in Android Bluetooth settings**, not inside the app.
- **The device measures; the app interprets.** The ESP32 sends computed epoch values over Bluetooth, as defined in `docs/ble-protocol.md`.
- **Sessions record only while the app is open with the screen on.** Background recording is out of scope and a limitation for the paper.

## Design principles

- **Honest about certainty.** Never make a reading look more precise or more clinical than the method behind it.
- **Never rely on colour alone.** Stress state always has an icon and text as well.
- **Show absence plainly.** Use "—" when a value is undefined. Log and Export currently show sample data, always tagged "Sample data". Real sessions replace it in ticket 3, with "No sessions yet." as the empty state.
- **Clinical in appearance, calm in use.** No emoji, and nothing that competes with the readings.
- **The Figma Make project is the wireframe.** It sets structure, not the visual design, which is in `DESIGN.md`.

## Platform

- **Shipping target:** Android phones, built with Expo (React Native) and TypeScript.
- **iPhone:** enabled only for trying the UI in Expo Go. Real Bluetooth in Step 2 is Android only.
- **Current review target:** laptop browser through `npx expo start --web`.
- Screens: Connect, Monitor (tab label Live), Sessions (Log), Share (Export), plus the launch notice.

## Open questions

- **Handoff versus Figma design for tickets 3–6.** This file records the handoff's decisions. The Figma brief predates them and asks for a 0–100 stress score, three stress stages and a patient code. Those aren't confirmed as dropped.
- **Brand voice** hasn't been defined beyond the clinical appearance above.
- **Accessibility target:** the only stated rule is not using colour alone. No WCAG level has been chosen.
