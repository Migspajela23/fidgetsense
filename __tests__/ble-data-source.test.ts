import { createBleDataSource, type BleManagerLike, type ScannedDevice } from '@/data/bleDataSource';
import { SERVICE_UUID } from '@/data/bleProtocol';
import { DeviceError, type DiscoveryEvent } from '@/data/dataSource';

/** A stand-in for react-native-ble-plx's BleManager that the test drives. */
function createFakeManager(initialState = 'PoweredOn') {
  let stateListener: ((state: string) => void) | null = null;
  let scanListener: ((error: unknown, device: ScannedDevice | null) => void) | null = null;
  const fake = {
    scannedFor: null as string[] | null,
    scanning: false,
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

  it('explains that connecting to a real device is not available yet', async () => {
    const { source } = await discover();
    const listener = { onEpoch: () => {}, onDisconnect: () => {} };

    await expect(source.connect('AA', listener)).rejects.toThrow(DeviceError);
    await expect(source.connect('AA', listener)).rejects.toThrow(
      "Live readings from a real FidgetSense aren't available yet. Use FidgetSense-SIM1 for now.",
    );
  });
});
