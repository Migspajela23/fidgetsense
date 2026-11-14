import {
  decodeEpochPayload,
  DEVICE_NAME_PREFIX,
  EPOCH_CHARACTERISTIC_UUID,
  SERVICE_UUID,
} from './bleProtocol';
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
  connectToDevice(id: string): Promise<unknown>;
  discoverAllServicesAndCharacteristicsForDevice(id: string): Promise<unknown>;
  readCharacteristicForDevice(id: string, service: string, characteristic: string): Promise<unknown>;
  monitorCharacteristicForDevice(
    id: string,
    service: string,
    characteristic: string,
    listener: (error: unknown, characteristic: { value: string | null } | null) => void,
  ): { remove(): void };
  onDeviceDisconnected(id: string, listener: () => void): { remove(): void };
  cancelDeviceConnection(id: string): Promise<unknown>;
};

export type BleDependencies = {
  manager: BleManagerLike;
  /** Android API level: 31 is Android 12. */
  androidApiLevel: number;
  /** Asks the user for these Android permissions; true if all were granted. */
  requestPermissions(permissions: string[]): Promise<boolean>;
  /** Waits between pairing retries. Defaults to a real timer. */
  wait?(ms: number): Promise<void>;
};

const ANDROID_12 = 31;

/** Up to 5 reads, 2 s apart, gives the user about 10 s to accept Android's pair prompt. */
const PAIRING_READ_ATTEMPTS = 5;
const PAIRING_RETRY_MS = 2000;

const realWait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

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
  wait = realWait,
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
    async connect(deviceId, listener) {
      // Set once connect() has handed back a connection; until then a drop shows up as a
      // failed read instead, and ends the attempt below.
      let ready = false;
      let ended = false;
      let notifications: { remove(): void } | null = null;

      // Ends the link once, whether the device dropped it or notifications failed.
      const lost = () => {
        if (!ready || ended) return;
        ended = true;
        dropped.remove();
        notifications?.remove();
        manager.cancelDeviceConnection(deviceId).catch(() => {});
        listener.onDisconnect();
      };
      // Subscribed before anything else, so no drop after connecting can be missed.
      const dropped = manager.onDeviceDisconnected(deviceId, lost);

      try {
        await manager.connectToDevice(deviceId);
        await manager.discoverAllServicesAndCharacteristicsForDevice(deviceId);
        // The characteristic needs an encrypted link, so this first read makes Android pair.
        // Android fails the read while pairing instead of retrying it, so retry here.
        for (let attempt = 1; ; attempt++) {
          try {
            await manager.readCharacteristicForDevice(deviceId, SERVICE_UUID, EPOCH_CHARACTERISTIC_UUID);
            break;
          } catch (error) {
            if (attempt >= PAIRING_READ_ATTEMPTS) throw error;
            await wait(PAIRING_RETRY_MS);
          }
        }
      } catch {
        dropped.remove();
        manager.cancelDeviceConnection(deviceId).catch(() => {});
        throw new DeviceError(
          "Couldn't connect to FidgetSense. Make sure it's on and close to the phone, then try again.",
        );
      }

      notifications = manager.monitorCharacteristicForDevice(
        deviceId,
        SERVICE_UUID,
        EPOCH_CHARACTERISTIC_UUID,
        (error, characteristic) => {
          // A failed subscription would otherwise leave Live waiting for readings forever.
          if (error) return lost();
          const epoch = characteristic?.value ? decodeEpochPayload(characteristic.value) : null;
          if (epoch) listener.onEpoch(epoch);
        },
      );
      ready = true;

      return {
        disconnect() {
          // Marked ended first, so the app's own disconnect isn't reported as a drop.
          ended = true;
          dropped.remove();
          notifications?.remove();
          manager.cancelDeviceConnection(deviceId).catch(() => {});
        },
      };
    },
  };
}
