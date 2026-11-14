# FidgetSense Bluetooth protocol

The contract between the ESP32 firmware and the FidgetSense app. Both sides follow this file. Change it only when both sides change together.

Agreed 12 Nov 2026. The app side is built in tickets B2 and B3 (see `HANDOFF.md`); the firmware is tracked separately.

## Roles

- **The device measures.** For each 5-second epoch, the ESP32 computes CF and the IPI statistics from debounced key presses and sends them. It doesn't send raw keypress times over Bluetooth.
- **The app interprets.** It timestamps, stores, classifies and displays what arrives.
- **USB study mode** stays for collecting training data. It prints raw keypress times plus the epoch values over USB serial and isn't part of this protocol.

## Connection

| Item | Value |
| --- | --- |
| Bluetooth | BLE 4.2 (ESP32-WROOM-32) |
| Pairing | In Android Bluetooth settings, so the device must support bonding with BLE security |
| Advertised name | `FidgetSense-XXXX`, where `XXXX` is unique per device, for example `FidgetSense-7F3A`. The suffix must **not** be derived from the Bluetooth MAC address, because reports must not identify the device. Assign it when flashing the firmware instead. |
| Service | One custom service. UUID: `750ab135-1c7b-4d03-83f6-53de289a5588` |
| Characteristic | One notify characteristic in that service. UUID: `58485387-ab4c-405d-b25f-9358155dae8a`. Read requires an encrypted (paired) link |
| Security | Bonding with "Just Works" pairing (no passkey, since the device has no screen or buttons for one), LE Secure Connections |
| Advertising | Flags and the service UUID in the advertisement; the name in the scan response, because both don't fit in 31 bytes |
| Platform | Android only for real Bluetooth |

The app lists only paired devices whose name starts with `FidgetSense`.

## Payload

One notification every 5 seconds, at the end of each epoch. 20 bytes, little-endian:

| Offset | Type | Field | Meaning |
| --- | --- | --- | --- |
| 0 | `uint32` | `epoch_seq` | Epoch number. Starts at 0 when the device powers on, then counts up by 1 |
| 4 | `float32` | `mean_CF` | Click frequency for the epoch, in clicks per second |
| 8 | `float32` | `mean_IPI_ms` | Mean inter-press interval, in milliseconds |
| 12 | `float32` | `IPI_SD_ms` | Standard deviation of the inter-press intervals, in milliseconds |
| 16 | `float32` | `IPI_CV` | Coefficient of variation: `IPI_SD_ms / mean_IPI_ms` |

- **Undefined IPI:** when an epoch has fewer than 2 presses, the three IPI fields are NaN. `mean_CF` is still sent, as 0 or 0.2.
- **Size:** 20 bytes fits the default BLE 4.2 packet, so no MTU negotiation is needed.
- **No other fields.** The app works out total clicks from `mean_CF`, and the hardware can't measure battery.

## How the app reads it

- **Timestamps:** the device has no real-time clock. The app uses the phone's clock when each notification arrives, and uses `epoch_seq` only for order, gaps and restarts.
- **Gaps:** if `epoch_seq` jumps forward (41, then 43), the missed epochs are a gap. The app adds no clicks for them, breaks the live graph, leaves them out of the Relaxed/Stressed share, and counts them per session.
- **Device restart:** if `epoch_seq` goes backwards (212, then 0), the device restarted. The session continues and the app records the restart. It isn't counted as a gap.
- **Dropped connection:** the app tries to reconnect for up to 30 s. If it reconnects, the same session continues, and the missed epochs are a gap. If it fails, the session ends.
- **Recording:** only while the app is open with the screen on. Background recording is out of scope.

## Testing

1. Unit tests on the app's 20-byte decoder, including NaN fields, gaps and restarts.
2. nRF Connect on a second phone, advertising as `FidgetSense-NRF1` and sending hand-made 20-byte values.

The app's simulator uses `FidgetSense-SIM1` and the automated tests use `FidgetSense-TEST`.
3. The real ESP32.

## Not decided yet

- The service and characteristic UUIDs.
- The firmware debounce lockout window, which sets the shortest IPI the device can measure.
