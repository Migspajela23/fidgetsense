export const EPOCH_SECONDS = 5;

/** One 5-second feature vector. IPI fields are NaN when the epoch had fewer than 2 presses. */
export type Epoch = {
  epochSeq: number;
  /** Clicks per second. */
  meanCF: number;
  meanIPI_ms: number;
  ipiSD_ms: number;
  ipiCV: number;
};

export type PairedDevice = {
  id: string;
  name: string;
};

export type DeviceListener = {
  onEpoch(epoch: Epoch): void;
  /** The device dropped the link. Not called after `Connection.disconnect`. */
  onDisconnect(): void;
};

export type Connection = {
  disconnect(): void;
};

/** Everything the app knows about the device comes through here: simulated now, BLE in Step 2. */
export interface DataSource {
  listPairedDevices(): Promise<PairedDevice[]>;
  connect(deviceId: string, listener: DeviceListener): Promise<Connection>;
}
