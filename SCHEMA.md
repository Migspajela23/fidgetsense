# FidgetSense data schema

The data shapes the app uses today, and the ones planned for later tickets. Planned shapes are proposals until their ticket is built. The Bluetooth wire format is in `docs/ble-protocol.md`.

## Units

| Quantity | Stored as | Shown as |
| --- | --- | --- |
| Click frequency (CF) | clicks per second (`meanCF`) | clicks per minute, rounded |
| Inter-press interval (IPI) | milliseconds | seconds, 2 decimals, e.g. `0.83s` |
| IPI coefficient of variation | ratio, `ipiSD_ms / meanIPI_ms` | not shown |
| Epoch length | 5 s (`EPOCH_SECONDS`) | — |
| Undefined IPI | `NaN` | `—` |

## Built

### `Epoch` — `src/data/dataSource.ts`

One 5-second feature vector from the device.

| Field | Type | Notes |
| --- | --- | --- |
| `epochSeq` | `number` | Epoch number from the device. Wire name `epoch_seq` |
| `meanCF` | `number` | Clicks per second |
| `meanIPI_ms` | `number` | `NaN` if the epoch had fewer than 2 presses |
| `ipiSD_ms` | `number` | `NaN` if fewer than 2 presses |
| `ipiCV` | `number` | `NaN` if fewer than 2 presses |

Total clicks for an epoch are derived as `round(meanCF × 5)`.

### `NearbyDevice` — `src/data/dataSource.ts`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Platform device ID. Never shown in reports |
| `name` | `string` | Advertised name, e.g. `FidgetSense-7F3A` |

### `DataSource` interface — `src/data/dataSource.ts`

```ts
discover(listener: (event: DiscoveryEvent) => void): () => void  // returns stop
// DiscoveryEvent = { kind: 'found'; device: NearbyDevice }
//                | { kind: 'problem'; problem: 'bluetooth-off' | 'permission-denied' | 'unsupported' | 'scan-failed' }
connect(deviceId: string, listener: { onEpoch(epoch: Epoch): void; onDisconnect(): void }): Promise<{ disconnect(): void }>
```

`onDisconnect` means the device dropped the link. It isn't called after the app calls `disconnect()`. A `connect()` that fails with a `DeviceError` has a message written for the user, which Connect shows as it is.

### `DeviceState` — `src/data/DeviceProvider.tsx`

| Field | Type | Notes |
| --- | --- | --- |
| `status` | `'idle' \| 'connecting' \| 'connected'` | |
| `device` | `NearbyDevice \| null` | |
| `latestEpoch` | `Epoch \| null` | `null` until the first reading |
| `totalClicks` | `number` | Since this connection started |
| `notice` | `ConnectNotice \| null` | Shown on Connect: `disconnected` or `ended` (each with whether the session was `saved`, `too-short` or `none`), or `connect-failed` |

The provider also exposes `sessions` (saved `Session`s, newest first), `connect()` and `endSession()`.

### `Session` — `src/data/session.ts`

Built in ticket 3. Kept in memory, newest first.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | `S-0001`, `S-0002`… in the order sessions are saved |
| `deviceLabel` | `string` | Random per session, e.g. `Device K7QX`. Never the MAC address or advertised name |
| `startedAt` | `number` | Phone clock when connecting started, ms since 1970 |
| `endedAt` | `number` | Phone clock when the session ended |
| `endReason` | `'user' \| 'disconnected'` | |
| `epochs` | `SessionEpoch[]` | |
| `baselineCF` | `number \| null` | Clicks per second set by calibration; `null` if the session ended while calibrating. Used for the report's Stressed line |

`SessionEpoch` = `Epoch` plus `receivedAt`, the phone clock when the reading arrived. `epochSeq` is kept so B2 can find gaps and restarts. Since ticket 4 it also carries `label`: `'Calibrating' | 'Relaxed' | 'Stressed'`, from the classifier.

Sessions shorter than 30 s (`MIN_SESSION_MS`) are discarded.

### Derived session values — `src/data/session.ts`

| Value | Definition |
| --- | --- |
| Duration | `endedAt − startedAt` |
| Total clicks | Sum of `round(meanCF × 5)` over the epochs |
| Report marks | `reportBins()`: one mark per epoch for sessions up to 36 epochs (3 minutes), otherwise one per 12 epochs (1 minute). A mark takes its most common label; a Relaxed–Stressed tie is `Mixed`, and a tie with Calibrating goes to the stress label. CF is the mean of its epochs |
| Average IPI | Mean of `meanIPI_ms` weighted by each epoch's intervals (presses − 1). Epochs with a NaN IPI are skipped; NaN if no epoch has an interval. Intervals that span two epochs aren't measured |

## Planned

### `SessionEpoch` gap fields — built in B2

| Field | Type | Notes |
| --- | --- | --- |
| `gapBefore` | `number` | Readings missed just before this one: `epochSeq` jumped forward by more than 1. 0 for the first epoch of a session |
| `restartBefore` | `boolean` | `epochSeq` went backwards just before this one, so the device restarted. Not counted as a gap |

Missed epochs add no clicks and aren't labelled. The report shows "Missed readings" (count and time) and "Device restarts" only when they happened.

### Stress labels — `src/data/provisionalClassifier.ts` and `src/data/session.ts`, built in ticket 4

The minimum-baseline rule below has a known weakness: the baseline is set as soon as the latest 12 epochs average 20 clicks/min, so after a slow start it mixes slow and fast epochs, sits just above the minimum, and normal clicking afterwards can read as Stressed.

| Value | Definition |
| --- | --- |
| Baseline CF | Mean `meanCF` over the first 60 s (12 epochs) |
| Minimum baseline | 20 clicks/min (`1/3` click/s). If the baseline is lower, calibration continues 5 s at a time until the mean of the latest 12 epochs reaches it |
| Label | `Stressed` when `meanCF / baseline ≥ 1.5`, otherwise `Relaxed`; `Calibrating` until the baseline is set |
| Labelled epoch | An epoch labelled `Relaxed` or `Stressed`. Calibrating epochs and gaps are not labelled |
| Predominant label | Whichever of Relaxed or Stressed covers more labelled epochs; `Mixed` on an exact tie; `Calibration only` when the session has no labelled epochs |
| Time Relaxed (session) | Relaxed epochs ÷ labelled epochs |
| Time Relaxed (Log summary) | Relaxed epochs ÷ labelled epochs, pooled across all sessions. Calibration-only sessions add nothing |

So the predominant label has four values: `Relaxed`, `Stressed`, `Mixed`, `Calibration only`. Only Relaxed and Stressed are stress labels; the other two are shown with their own icon and text.

### Storage — Step 2

Sessions move to `expo-sqlite` in Step 2. Table design is open; it should keep one row per session and one per epoch, matching the shapes above.
