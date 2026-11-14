# FidgetSense working rules

Rules for anyone changing this repo, people or agents. Expo-specific guidance is in `AGENTS.md`; read it first.

## Before calling a change done

1. `npm test` passes.
2. `npm run typecheck` passes.
3. `npm run lint` passes.
4. For UI changes, look at the result at phone size (375 wide) in the browser or on a phone.
5. For dependency changes, `npx expo-doctor` passes.

## Expo

- Check the Expo SDK 58 docs before using any Expo or React Native API. Don't trust memory: APIs change every SDK.
- Add packages with `npx expo install`, not `npm install`. Prefix with `EXPO_OFFLINE=1` if Expo's version API can't be reached.
- Never create or edit `ios/` or `android/`. Configure native behaviour in `app.json` and config plugins.
- Anything with native code (such as `react-native-ble-plx`) needs a development build; it won't run in Expo Go.

## Code

- Routes live in `src/app/`; everything else lives outside it.
- Screens get device data only through `DeviceProvider`, never from the simulator or Bluetooth directly.
- New device sources implement `DataSource`. The screens must not need changes when the source changes.
- Undefined IPI is `NaN` in data and `—` on screen. Never show `NaN`.
- Store CF in clicks per second and IPI in milliseconds; convert only for display (see `SCHEMA.md`).
- Use tokens from `src/theme.ts`. No raw colours or font names in components.
- Custom fonts set the weight through the family. Never use `fontWeight` with them.
- Icon factories return named functions (lint rule `react/display-name`).
- Don't hide a tab with `href: null` if anything redirects to it; it loops forever. Use `tabBarItemStyle: { display: 'none' }`.

## Product

- Stress state is never shown by colour alone: always an icon and text, or a chart legend.
- The provisional rule is always labelled as provisional.
- Any sample data must be tagged "Sample data" and kept in one file under `src/data/`. None is in the app now.
- Reports use a random device label, never the MAC address or the advertised name.
- No accounts, backend, analytics or network calls in the app.
- The Bluetooth payload follows `docs/ble-protocol.md`. Change it only together with the firmware.

## Tests

- Test the whole app through `renderApp()` (Seam 1) and assert only what a user sees or a screen reader hears.
- Drive time with the manual clock, never real timers or `sleep`.
- `renderRouter` and `fireEvent.press` are async: `await` them.
- Helpers go in `test-support/`, not `__tests__/`, so Jest doesn't run them as tests.

## Git

- Work on `main`; the remote is the private GitHub repo `Migspajela23/fidgetsense`.
- One logical change per commit, with a message that says what changed and why.

## Docs

Keep these current when a change affects them:

| File | Covers |
| --- | --- |
| `PRODUCT.md` | Who it's for, product truths, principles |
| `PRD.md` | Requirements and their status |
| `ARCHITECTURE.md` | Structure and data flow |
| `SCHEMA.md` | Data shapes and units |
| `DESIGN.md` | Visual design and tokens |
| `RULES.md` | These rules |
| `docs/HANDOFF.md` | Decisions, tickets, open items |
| `docs/ble-protocol.md` | Device-to-app contract |
