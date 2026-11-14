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
      listener?.onEpoch({
        epochSeq: 1,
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
