import type { DataSource, DeviceListener, Epoch, PairedDevice } from '@/data/dataSource';

export const scriptedDevice: PairedDevice = { id: 'scripted-1', name: 'FidgetSense-TEST' };

/** A data source whose every event is triggered by the test. */
export function createScriptedDataSource(devices: PairedDevice[] = [scriptedDevice]) {
  let listener: DeviceListener | null = null;
  let shouldFailConnect = false;

  const source: DataSource & {
    emitEpoch(epoch: Partial<Epoch>): void;
    dropConnection(): void;
    failNextConnect(): void;
  } = {
    listPairedDevices: async () => devices,
    connect: async (_deviceId, deviceListener) => {
      if (shouldFailConnect) {
        shouldFailConnect = false;
        throw new Error('scripted connection failure');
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
    failNextConnect() {
      shouldFailConnect = true;
    },
  };
  return source;
}
