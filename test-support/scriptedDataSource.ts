import type {
  DataSource,
  DeviceListener,
  DiscoveryEvent,
  DiscoveryProblem,
  Epoch,
  NearbyDevice,
} from '@/data/dataSource';

export const scriptedDevice: NearbyDevice = { id: 'scripted-1', name: 'FidgetSense-TEST' };

/** A data source whose every event is triggered by the test. */
export function createScriptedDataSource(devices: NearbyDevice[] = [scriptedDevice]) {
  let listener: DeviceListener | null = null;
  // Counts up like the device does, unless a test sets epochSeq itself.
  let nextEpochSeq = 1;
  let discoveryListener: ((event: DiscoveryEvent) => void) | null = null;
  let nextConnectError: Error | null = null;

  const source: DataSource & {
    findDevice(device: NearbyDevice): void;
    reportProblem(problem: DiscoveryProblem): void;
    emitEpoch(epoch: Partial<Epoch>): void;
    dropConnection(): void;
    failNextConnect(error?: Error): void;
  } = {
    discover(onEvent) {
      discoveryListener = onEvent;
      for (const device of devices) onEvent({ kind: 'found', device });
      return () => {
        discoveryListener = null;
      };
    },
    findDevice(device) {
      discoveryListener?.({ kind: 'found', device });
    },
    reportProblem(problem) {
      discoveryListener?.({ kind: 'problem', problem });
    },
    connect: async (_deviceId, deviceListener) => {
      if (nextConnectError) {
        const error = nextConnectError;
        nextConnectError = null;
        throw error;
      }
      listener = deviceListener;
      return {
        disconnect() {
          listener = null;
        },
      };
    },
    emitEpoch(epoch) {
      const epochSeq = epoch.epochSeq ?? nextEpochSeq;
      nextEpochSeq = epochSeq + 1;
      listener?.onEpoch({
        epochSeq,
        meanCF: 1,
        meanIPI_ms: 1000,
        ipiSD_ms: 200,
        ipiCV: 0.2,
        ...epoch,
      });
    },
    dropConnection() {
      listener?.onDisconnect();
      listener = null;
    },
    failNextConnect(error = new Error('scripted connection failure')) {
      nextConnectError = error;
    },
  };
  return source;
}
