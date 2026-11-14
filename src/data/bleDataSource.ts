import { DEVICE_NAME_PREFIX, SERVICE_UUID } from './bleProtocol';
import { DeviceError, type DataSource, type DiscoveryProblem } from './dataSource';

/** The part of a scanned device the app reads. */
export type ScannedDevice = {
  id: string;
  name: string | null;
  localName: string | null;
};

/** The parts of react-native-ble-plx's BleManager this source uses, so tests can fake it. */
export type BleManagerLike = {
  onStateChange(listener: (state: string) => void, emitCurrentState?: boolean): { remove(): void };
  startDeviceScan(
    uuids: string[] | null,
    options: null,
    listener: (error: unknown, device: ScannedDevice | null) => void,
  ): unknown;
  stopDeviceScan(): unknown;
};

export type BleDependencies = {
  manager: BleManagerLike;
  /** Android API level: 31 is Android 12. */
  androidApiLevel: number;
  /** Asks the user for these Android permissions; true if all were granted. */
  requestPermissions(permissions: string[]): Promise<boolean>;
};

const ANDROID_12 = 31;

/** react-native-ble-plx states that stop scanning. Unknown and Resetting just wait. */
const problemForState: Record<string, DiscoveryProblem | undefined> = {
  PoweredOff: 'bluetooth-off',
  Unauthorized: 'permission-denied',
  Unsupported: 'unsupported',
};

const permissionsFor = (apiLevel: number) =>
  apiLevel >= ANDROID_12
    ? ['android.permission.BLUETOOTH_SCAN', 'android.permission.BLUETOOTH_CONNECT']
    : ['android.permission.ACCESS_FINE_LOCATION'];

/** Finds real FidgetSense devices over Bluetooth Low Energy. */
export function createBleDataSource({
  manager,
  androidApiLevel,
  requestPermissions,
}: BleDependencies): DataSource {
  return {
    discover(listener) {
      let stopped = false;
      let scanning = false;
      let stateSubscription: { remove(): void } | null = null;

      const stopScan = () => {
        if (!scanning) return;
        scanning = false;
        // ble-plx returns a promise here; a failed stop leaves nothing to do.
        Promise.resolve(manager.stopDeviceScan()).catch(() => {});
      };

      // Any scan failure, e.g. Android throttling more than 5 scans in 30 s.
      const scanFailed = () => {
        if (stopped) return;
        stopScan();
        listener({ kind: 'problem', problem: 'scan-failed' });
      };

      const startScan = () => {
        if (scanning) return;
        scanning = true;
        const started = manager.startDeviceScan([SERVICE_UUID], null, (error, device) => {
          if (error) return scanFailed();
          const name = device?.localName ?? device?.name;
          if (!device || !name?.startsWith(DEVICE_NAME_PREFIX)) return;
          listener({ kind: 'found', device: { id: device.id, name } });
        });
        Promise.resolve(started).catch(scanFailed);
      };

      requestPermissions(permissionsFor(androidApiLevel))
        .then((granted) => {
          if (stopped) return;
          if (!granted) {
            listener({ kind: 'problem', problem: 'permission-denied' });
            return;
          }
          // Scan only while Bluetooth is on; react-native-ble-plx names the states.
          stateSubscription = manager.onStateChange((state) => {
            if (state === 'PoweredOn') return startScan();
            const problem = problemForState[state];
            if (problem) {
              stopScan();
              listener({ kind: 'problem', problem });
            }
          }, true);
        })
        .catch(scanFailed);

      return () => {
        stopped = true;
        stateSubscription?.remove();
        stopScan();
      };
    },
    // Reading epochs from the device is ticket B2.
    connect: async () => {
      throw new DeviceError(
        "Live readings from a real FidgetSense aren't available yet. Use FidgetSense-SIM1 for now.",
      );
    },
  };
}
