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

export type NearbyDevice = {
  id: string;
  name: string;
};

/** Why discovery can't find devices right now. */
export type DiscoveryProblem = 'bluetooth-off' | 'permission-denied' | 'unsupported' | 'scan-failed';

export type DiscoveryEvent =
  | { kind: 'found'; device: NearbyDevice }
  | { kind: 'problem'; problem: DiscoveryProblem };

export type DeviceListener = {
  onEpoch(epoch: Epoch): void;
  /** The device dropped the link. Not called after `Connection.disconnect`. */
  onDisconnect(): void;
};

/** A failure whose message is written for the user and shown as it is. */
export class DeviceError extends Error {
  name = 'DeviceError';
}

export type Connection = {
  disconnect(): void;
};

/** Everything the app knows about the device comes through here: the simulator or Bluetooth. */
export interface DataSource {
  /**
   * Starts looking for nearby FidgetSense devices and reports each one found, or why it
   * can't look. The same device may be reported more than once. Returns a function that stops.
   */
  discover(listener: (event: DiscoveryEvent) => void): () => void;
  connect(deviceId: string, listener: DeviceListener): Promise<Connection>;
}
