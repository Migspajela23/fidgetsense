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

### `PairedDevice` — `src/data/dataSource.ts`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Platform device ID. Never shown in reports |
| `name` | `string` | Advertised name, e.g. `FidgetSense-7F3A` |

### `DataSource` interface — `src/data/dataSource.ts`

```ts
listPairedDevices(): Promise<PairedDevice[]>
connect(deviceId: string, listener: { onEpoch(epoch: Epoch): void; onDisconnect(): void }): Promise<{ disconnect(): void }>
```

`onDisconnect` means the device dropped the link. It isn't called after the app calls `disconnect()`.

### `DeviceState` — `src/data/DeviceProvider.tsx`

| Field | Type | Notes |
| --- | --- | --- |
| `status` | `'idle' \| 'connecting' \| 'connected'` | |
| `device` | `PairedDevice \| null` | |
| `latestEpoch` | `Epoch \| null` | `null` until the first reading |
| `totalClicks` | `number` | Since this connection started |
| `lastProblem` | `'disconnected' \| 'connect-failed' \| null` | Shown on Connect |

### Sample data — `src/data/sampleSessions.ts`

Temporary, deleted in ticket 3.

`SampleSession`: `id`, `date`, `start` (display strings), `durationMinutes`, `totalClicks`, `relaxedPercent`.

`SampleMinute`: `label` (`'Relaxed' | 'Stressed' | 'Calibrating'`), `clicksPerMinute`.

Derived values: predominant label is Relaxed when `relaxedPercent ≥ 50`; average IPI is `durationMinutes × 60 / totalClicks` seconds; time Relaxed across sessions is weighted by duration.

## Planned

### `Session` — ticket 3 (in memory)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Shown on the report, e.g. `S-0007` |
| `deviceLabel` | `string` | Random label for reports, never the MAC address or advertised name |
| `startedAt` | `number` | Phone clock, ms since epoch |
| `endedAt` | `number \| null` | `null` while recording |
| `endReason` | `'user' \| 'disconnected'` | |
| `epochs` | `SessionEpoch[]` | |

### `SessionEpoch` — ticket 3, extended in tickets 4 and B2

| Field | Type | Notes |
| --- | --- | --- |
| `receivedAt` | `number` | Phone clock when the reading arrived |
| `epochSeq` | `number` | Kept so B2 can find gaps and restarts |
| `meanCF`, `meanIPI_ms`, `ipiSD_ms`, `ipiCV` | `number` | Copied from `Epoch` |
| `label` | `'Calibrating' \| 'Relaxed' \| 'Stressed'` | Added in ticket 4 |

Rules: sessions shorter than 30 s are discarded. In B2, a forward jump in `epochSeq` adds gap entries counted per session, and a backward jump records a device restart.

### Derived session values — ticket 4

| Value | Definition |
| --- | --- |
| Baseline CF | Mean `meanCF` over the first 60 s (12 epochs) |
| Label | `Stressed` when `meanCF / baseline ≥ 1.5`, otherwise `Relaxed`; `Calibrating` during the baseline |
| Predominant label | The label covering more labelled epochs |
| Time Relaxed | Relaxed epochs ÷ labelled epochs, excluding Calibrating and gaps |

### Storage — Step 2

Sessions move to `expo-sqlite` in Step 2. Table design is open; it should keep one row per session and one per epoch, matching the shapes above.
