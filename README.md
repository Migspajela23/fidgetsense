# FidgetSense companion app

React Native (Expo SDK 58) + TypeScript companion app for the Smart Tactile Fidget Device thesis. Android is the target platform; during the UI-only MVP the app is viewed in a laptop browser.

Current state: **ticket 1, app shell**. Three bottom tabs (Monitor, Sessions, Share) with placeholder screens. No BLE, data, or classifier yet.

## Requirements

- Node.js 20 or newer (built with Node 22)
- npm

## Run it

```bash
npm install
npm run web      # opens the app in your browser (press w if it does not open)
```

## Checks

```bash
npm test          # Jest + React Native Testing Library
npm run typecheck # TypeScript, no emit
npm run lint      # ESLint (eslint-config-expo)
```

Run all three before calling a ticket done.

## Project layout

- `src/app/` holds routes only (Expo Router): `_layout.tsx` defines the bottom tabs; `index.tsx` is Monitor, `sessions.tsx` and `share.tsx` the other tabs.
- `src/components/` holds shared UI that is not a route.
- `__tests__/` holds tests. Keep tests out of `src/app/`, because every file there becomes a route.

## Testing approach

Tests render the real app with `renderRouter('./src/app')` from `expo-router/testing-library` and assert only what a user sees: text, tabs, the current path. Later tickets inject a scripted data source and a controllable clock at this same seam instead of testing internals.

Notes for this SDK:

- `renderRouter` and `fireEvent.press` are async, so always `await` them.
- Bottom tabs are exposed to accessibility as buttons labelled `"<Name>, tab, n of 3"`.

## Adding packages

Use `npx expo install <package>` rather than `npm install`, so versions match SDK 58. If the Expo version lookup fails on a restricted network, prefix the command with `EXPO_OFFLINE=1` to use the versions bundled with the SDK.

## Later (Step 2)

BLE requires a development build on a real Android phone (`npx expo run:android`), not Expo Go and not the web build. See the design doc for the BLE payload format and the rest of Step 2.
