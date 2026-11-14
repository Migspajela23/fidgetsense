import { ActivityAction, startActivityAsync } from 'expo-intent-launcher';
import { Platform } from 'react-native';

/** Opens Android's Bluetooth settings. Does nothing on the web or iPhone. */
export async function openBluetoothSettings() {
  if (Platform.OS !== 'android') return;
  try {
    await startActivityAsync(ActivityAction.BLUETOOTH_SETTINGS);
  } catch {
    // Some phones lack this screen; the button just does nothing there.
  }
}
