import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { use, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BandCard } from '@/components/BandCard';
import { DataSourceContext } from '@/data/DataSourceContext';
import type { PairedDevice } from '@/data/dataSource';
import { useDevice } from '@/data/DeviceProvider';
import { colors, radius, shadow } from '@/theme';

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
          <Ionicons name="alert-circle-outline" size={20} color={colors.amber800} />
          <Text style={styles.problemText}>{problemText[lastProblem]}</Text>
        </View>
      )}

      <BandCard
        tone="navy"
        icon="bluetooth"
        title="Connect device"
        subtitle="Pair FidgetSense in Bluetooth settings first">
        {/* Does nothing in the browser build. Step 2 opens Android's Bluetooth settings. */}
        <Pressable
          style={styles.settingsButton}
          accessibilityRole="button"
          accessibilityLabel="Open Bluetooth settings"
          onPress={() => {}}>
          <Ionicons name="bluetooth" size={16} color={colors.white} />
          <Text style={styles.settingsButtonText}>Open Bluetooth settings</Text>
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
            <View style={styles.deviceTile}>
              <Ionicons name="hardware-chip-outline" size={16} color={colors.white} />
            </View>
            <Text style={styles.deviceName}>{item.name}</Text>
            {status === 'connecting' && device?.id === item.id && (
              <Text style={styles.hint}>Connecting…</Text>
            )}
          </Pressable>
        ))}
      </BandCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.slate50,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  problem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 2,
    borderColor: colors.amber300,
    borderRadius: radius.tile,
    backgroundColor: colors.amber50,
  },
  problemText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: colors.amber800,
  },
  settingsButton: {
    ...shadow.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.tile,
    backgroundColor: colors.teal600,
  },
  settingsButtonText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: colors.white,
  },
  sectionTitle: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.slate500,
  },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.slate200,
    borderRadius: radius.tile,
    backgroundColor: colors.slate50,
  },
  deviceTile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: radius.tile,
    backgroundColor: colors.teal500,
  },
  deviceName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.slate900,
  },
  hint: {
    fontSize: 12,
    color: colors.slate500,
  },
});
