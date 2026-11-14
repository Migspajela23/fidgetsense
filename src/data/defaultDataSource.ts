import { NativeModules, PermissionsAndroid, Platform, type Permission } from 'react-native';

import { createBleDataSource } from './bleDataSource';
import { systemClock } from './clock';
import { combineDataSources } from './combinedDataSource';
import type { DataSource } from './dataSource';
import { createSimulatedDevice } from './simulatedDevice';

/**
 * The simulator everywhere, plus real Bluetooth on Android when the app runs as a development
 * or release build. Expo Go and the web don't include react-native-ble-plx's native code.
 */
export function createDefaultDataSource(): DataSource {
  const simulator = createSimulatedDevice(systemClock);
  if (Platform.OS !== 'android' || !NativeModules.BlePlx) return simulator;

  // Loaded only here, so Expo Go and the web never touch the native module.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { BleManager } = require('react-native-ble-plx') as typeof import('react-native-ble-plx');
  const bluetooth = createBleDataSource({
    manager: new BleManager(),
    androidApiLevel: Number(Platform.Version),
    requestPermissions: async (permissions) => {
      const results = await PermissionsAndroid.requestMultiple(permissions as Permission[]);
      return Object.values(results).every((result) => result === PermissionsAndroid.RESULTS.GRANTED);
    },
  });
  return combineDataSources([bluetooth, simulator]);
}
