import { createBleDataSource, type BleManagerLike, type ScannedDevice } from '@/data/bleDataSource';
import { EPOCH_CHARACTERISTIC_UUID, SERVICE_UUID } from '@/data/bleProtocol';
import { DeviceError, type DiscoveryEvent, type Epoch } from '@/data/dataSource';

const toBase64 = (bytes: number[]) => btoa(String.fromCharCode(...bytes));

/** A 20-byte payload: epoch_seq 7, mean_CF 0.8, mean_IPI_ms 1000, IPI_SD_ms 0, IPI_CV 0. */
const SAMPLE_PAYLOAD = toBase64([
  0x07, 0x00, 0x00, 0x00,
  0xcd, 0xcc, 0x4c, 0x3f,
  0x00, 0x00, 0x7a, 0x44,
  0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00,
]);

/** A stand-in for react-native-ble-plx's BleManager that the test drives. */
function createFakeManager(initialState = 'PoweredOn') {
  let stateListener: ((state: string) => void) | null = null;
  let scanListener: ((error: unknown, device: ScannedDevice | null) => void) | null = null;
  let notifyListener: ((error: unknown, characteristic: { value: string | null } | null) => void) | null = null;
  let disconnectListener: (() => void) | null = null;
  const fake = {
    scannedFor: null as string[] | null,
    scanning: false,
    /** How many reads fail before one succeeds, as while Android is still pairing. */
    failingReads: 0,
    failConnect: false,
    connectedTo: null as string | null,
    monitoring: null as [string, string, string] | null,
    cancelled: [] as string[],
    notify(value: string) {
      notifyListener?.(null, { value });
    },
    failNotifications(error: unknown) {
      notifyListener?.(error, null);
    },
    dropLink() {
      disconnectListener?.();
    },
    setState(state: string) {
      stateListener?.(state);
    },
    advertise(device: ScannedDevice) {
      scanListener?.(null, device);
    },
    failScan(error: unknown) {
      scanListener?.(error, null);
    },
    manager: {
      onStateChange(listener: (state: string) => void, emitCurrentState?: boolean) {
        stateListener = listener;
        if (emitCurrentState) listener(initialState);
        return {
          remove() {
            stateListener = null;
          },
        };
      },
      startDeviceScan(uuids: string[] | null, _options: unknown, listener: typeof scanListener) {
        fake.scannedFor = uuids;
        fake.scanning = true;
        scanListener = listener;
      },
      stopDeviceScan() {
        fake.scanning = false;
        scanListener = null;
      },
      async connectToDevice(id: string) {
        if (fake.failConnect) throw new Error('Device not found');
        fake.connectedTo = id;
        return {};
      },
      async discoverAllServicesAndCharacteristicsForDevice() {
        return {};
      },
      async readCharacteristicForDevice() {
        if (fake.failingReads > 0) {
          fake.failingReads -= 1;
          throw new Error('Insufficient authentication');
        }
        return { value: SAMPLE_PAYLOAD };
      },
      monitorCharacteristicForDevice(
        id: string,
        service: string,
        characteristic: string,
        listener: NonNullable<typeof notifyListener>,
      ) {
        fake.monitoring = [id, service, characteristic];
        notifyListener = listener;
        return {
          remove() {
            notifyListener = null;
          },
        };
      },
      onDeviceDisconnected(_id: string, listener: () => void) {
        disconnectListener = listener;
        return {
          remove() {
            disconnectListener = null;
          },
        };
      },
      async cancelDeviceConnection(id: string) {
        fake.cancelled.push(id);
        return {};
      },
    } satisfies BleManagerLike,
  };
  return fake;
}

async function discover(options: { apiLevel?: number; grant?: boolean; state?: string } = {}) {
  const fake = createFakeManager(options.state);
  const asked: string[][] = [];
  const source = createBleDataSource({
    manager: fake.manager,
    androidApiLevel: options.apiLevel ?? 34,
    requestPermissions: async (permissions) => {
      asked.push(permissions);
      return options.grant ?? true;
    },
    wait: async () => {},
  });
  const events: DiscoveryEvent[] = [];
  const stop = source.discover((event) => events.push(event));
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { fake, asked, events, stop, source };
}

describe('Bluetooth data source', () => {
  it('asks for Android 12+ permissions, scans for the FidgetSense service and reports only FidgetSense devices', async () => {
    const { fake, asked, events } = await discover();

    expect(asked).toEqual([['android.permission.BLUETOOTH_SCAN', 'android.permission.BLUETOOTH_CONNECT']]);
    expect(fake.scannedFor).toEqual([SERVICE_UUID]);

    fake.advertise({ id: 'AA', name: null, localName: 'FidgetSense-0001' });
    fake.advertise({ id: 'BB', name: 'Headphones', localName: null });

    expect(events).toEqual([{ kind: 'found', device: { id: 'AA', name: 'FidgetSense-0001' } }]);
  });

  it('asks for location on Android 11 and older, where scanning needs it', async () => {
    const { asked } = await discover({ apiLevel: 30 });

    expect(asked).toEqual([['android.permission.ACCESS_FINE_LOCATION']]);
  });

  it('reports a refused permission and does not scan', async () => {
    const { fake, events } = await discover({ grant: false });

    expect(events).toEqual([{ kind: 'problem', problem: 'permission-denied' }]);
    expect(fake.scanning).toBe(false);
  });

  it('reports Bluetooth off, then scans once it is turned on', async () => {
    const { fake, events } = await discover({ state: 'PoweredOff' });

    expect(events).toEqual([{ kind: 'problem', problem: 'bluetooth-off' }]);
    expect(fake.scanning).toBe(false);

    fake.setState('PoweredOn');

    expect(fake.scanning).toBe(true);
  });

  it('reports a phone without Bluetooth Low Energy, or one that blocks it', async () => {
    expect((await discover({ state: 'Unsupported' })).events).toEqual([
      { kind: 'problem', problem: 'unsupported' },
    ]);
    expect((await discover({ state: 'Unauthorized' })).events).toEqual([
      { kind: 'problem', problem: 'permission-denied' },
    ]);
  });

  it('reports a failed scan, such as Android throttling repeated scans', async () => {
    const { fake, events } = await discover();

    fake.failScan(new Error('Scan throttled'));

    expect(events).toEqual([{ kind: 'problem', problem: 'scan-failed' }]);
    expect(fake.scanning).toBe(false);
  });

  it('reports a failed scan when the permission prompt itself fails', async () => {
    const fake = createFakeManager();
    const source = createBleDataSource({
      manager: fake.manager,
      androidApiLevel: 34,
      requestPermissions: () => Promise.reject(new Error('No activity')),
    });
    const events: DiscoveryEvent[] = [];
    source.discover((event) => events.push(event));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(events).toEqual([{ kind: 'problem', problem: 'scan-failed' }]);
  });

  it('stops scanning and stops reporting when discovery is stopped', async () => {
    const { fake, events, stop } = await discover();

    stop();
    fake.setState('PoweredOff');

    expect(fake.scanning).toBe(false);
    expect(events).toEqual([]);
  });

  it('connects, reads once to start pairing, and streams decoded epochs', async () => {
    const { fake, source } = await discover();
    const epochs: Epoch[] = [];

    await source.connect('AA', { onEpoch: (epoch) => epochs.push(epoch), onDisconnect: () => {} });

    expect(fake.connectedTo).toBe('AA');
    expect(fake.monitoring).toEqual(['AA', SERVICE_UUID, EPOCH_CHARACTERISTIC_UUID]);

    fake.notify(SAMPLE_PAYLOAD);

    expect(epochs).toHaveLength(1);
    expect(epochs[0]).toMatchObject({ epochSeq: 7, meanIPI_ms: 1000, ipiSD_ms: 0, ipiCV: 0 });
    expect(epochs[0].meanCF).toBeCloseTo(0.8, 6);
  });

  it('reports a dropped link, but not a disconnect the app asked for', async () => {
    const { fake, source } = await discover();
    let drops = 0;
    const listener = { onEpoch: () => {}, onDisconnect: () => (drops += 1) };

    await source.connect('AA', listener);
    fake.dropLink();
    expect(drops).toBe(1);

    const connection = await source.connect('AA', listener);
    connection.disconnect();
    fake.dropLink();

    expect(drops).toBe(1);
    // Once to tidy up after the drop, once for the app's own disconnect.
    expect(fake.cancelled).toEqual(['AA', 'AA']);
  });

  it('explains a failed connection in words the user can act on', async () => {
    const { fake, source } = await discover();
    fake.failConnect = true;
    const listener = { onEpoch: () => {}, onDisconnect: () => {} };

    const attempt = source.connect('AA', listener);

    await expect(attempt).rejects.toThrow(DeviceError);
    await expect(attempt).rejects.toThrow(
      "Couldn't connect to FidgetSense. Make sure it's on and close to the phone, then try again.",
    );
    expect(fake.cancelled).toEqual(['AA']);
  });

  it('retries the first read while Android is still pairing', async () => {
    const { fake, source } = await discover();
    fake.failingReads = 2;

    await source.connect('AA', { onEpoch: () => {}, onDisconnect: () => {} });

    expect(fake.monitoring).not.toBeNull();
  });

  it('gives up if pairing never completes', async () => {
    const { fake, source } = await discover();
    fake.failingReads = 10;

    await expect(source.connect('AA', { onEpoch: () => {}, onDisconnect: () => {} })).rejects.toThrow(
      DeviceError,
    );
    expect(fake.monitoring).toBeNull();
  });

  it('ignores notifications that are not a 20-byte payload', async () => {
    const { fake, source } = await discover();
    const epochs: Epoch[] = [];
    await source.connect('AA', { onEpoch: (epoch) => epochs.push(epoch), onDisconnect: () => {} });

    fake.notify(toBase64([1, 2, 3]));
    fake.notify('not base64!');

    expect(epochs).toEqual([]);
  });

  it('ends the connection, once, when notifications fail', async () => {
    const { fake, source } = await discover();
    let drops = 0;
    await source.connect('AA', { onEpoch: () => {}, onDisconnect: () => (drops += 1) });

    fake.failNotifications(new Error('Notify not permitted'));
    fake.dropLink();

    expect(drops).toBe(1);
    expect(fake.cancelled).toEqual(['AA']);
  });
});
