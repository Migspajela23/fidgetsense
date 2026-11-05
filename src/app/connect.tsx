import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { use, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DataSourceContext } from '@/data/DataSourceContext';
import type { PairedDevice } from '@/data/dataSource';
import { useDevice } from '@/data/DeviceProvider';

const problemText = {
  disconnected: 'FidgetSense disconnected. Connect again to continue.',
  'connect-failed': "Couldn't connect. Check that FidgetSense is on, then try again.",
};

export default function ConnectScreen() {
  const source = use(DataSourceContext);
  const { status, device, lastProblem, connect } = useDevice();
  const [paired, setPaired] = useState<PairedDevice[] | null>(null);

  useEffect(() => {
    let current = true;
    source.listPairedDevices().then((devices) => {
      if (current) setPaired(devices);
    });
    return () => {
      current = false;
    };
  }, [source]);

  if (status === 'connected') return <Redirect href="/" />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {lastProblem && (
        <View style={styles.problem}>
          <Ionicons name="alert-circle-outline" size={20} color="#92400e" />
          <Text style={styles.problemText}>{problemText[lastProblem]}</Text>
        </View>
      )}

      <Text style={styles.title} accessibilityRole="header">
        Pair FidgetSense in Bluetooth settings first
      </Text>
      {/* Does nothing in the browser build. Step 2 opens Android's Bluetooth settings. */}
      <Pressable style={styles.secondaryButton} accessibilityRole="button" onPress={() => {}}>
        <Text style={styles.secondaryButtonText}>Open Bluetooth settings</Text>
      </Pressable>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Paired devices
      </Text>
      {paired?.length === 0 && <Text style={styles.hint}>No paired devices found.</Text>}
      {paired?.map((item) => (
        <Pressable
          key={item.id}
          style={styles.device}
          accessibilityRole="button"
          accessibilityLabel={item.name}
          disabled={status === 'connecting'}
          onPress={() => connect(item)}>
          <Ionicons name="bluetooth" size={20} color="#1d4ed8" />
          <Text style={styles.deviceName}>{item.name}</Text>
          {status === 'connecting' && device?.id === item.id && (
            <Text style={styles.hint}>Connecting…</Text>
          )}
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 24,
    gap: 12,
  },
  problem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fef3c7',
  },
  problemText: {
    flex: 1,
    fontSize: 15,
    color: '#92400e',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1d4ed8',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  sectionTitle: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  deviceName: {
    flex: 1,
    fontSize: 16,
  },
  hint: {
    fontSize: 14,
    color: '#555',
  },
});
