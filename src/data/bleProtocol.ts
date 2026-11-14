import type { Epoch } from './dataSource';

/** Values shared with the firmware. They must match docs/ble-protocol.md and firmware/config.h. */
export const SERVICE_UUID = '750ab135-1c7b-4d03-83f6-53de289a5588';
export const EPOCH_CHARACTERISTIC_UUID = '58485387-ab4c-405d-b25f-9358155dae8a';

/** Every FidgetSense advertises a name starting with this, e.g. "FidgetSense-0001". */
export const DEVICE_NAME_PREFIX = 'FidgetSense';

export const PAYLOAD_BYTES = 20;

/**
 * Decodes one notification, as react-native-ble-plx delivers it (base64), into an epoch.
 * Layout, little-endian: uint32 epoch_seq | float32 mean_CF | float32 mean_IPI_ms |
 * float32 IPI_SD_ms | float32 IPI_CV. NaN in the IPI fields means fewer than 2 presses.
 * Returns null for anything that isn't exactly 20 bytes.
 */
export function decodeEpochPayload(base64: string): Epoch | null {
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    return null;
  }
  if (binary.length !== PAYLOAD_BYTES) return null;

  const view = new DataView(new ArrayBuffer(PAYLOAD_BYTES));
  for (let i = 0; i < PAYLOAD_BYTES; i++) view.setUint8(i, binary.charCodeAt(i));

  return {
    epochSeq: view.getUint32(0, true),
    meanCF: view.getFloat32(4, true),
    meanIPI_ms: view.getFloat32(8, true),
    ipiSD_ms: view.getFloat32(12, true),
    ipiCV: view.getFloat32(16, true),
  };
}
