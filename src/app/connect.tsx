import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { use, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel } from '@/components/Panel';
import { DataSourceContext } from '@/data/DataSourceContext';
import type { PairedDevice } from '@/data/dataSource';
import { useDevice } from '@/data/DeviceProvider';
import { colors, fonts, radius } from '@/theme';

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
          <Ionicons name="alert-circle-outline" size={20} color={colors.noticeText} />
          <Text style={styles.problemText}>{problemText[lastProblem]}</Text>
        </View>
      )}

      <Text style={styles.title} accessibilityRole="header">
        Connect device
      </Text>
      <Text style={styles.instruction}>Pair FidgetSense in Bluetooth settings first</Text>

      {/* Does nothing in the browser build. Step 2 opens Android's Bluetooth settings. */}
      <Pressable
        style={({ pressed }) => [styles.settingsButton, pressed && styles.settingsButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Open Bluetooth settings"
        onPress={() => {}}>
        <Text style={styles.settingsButtonText}>Open Bluetooth settings</Text>
      </Pressable>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Paired devices
      </Text>
      {paired?.length === 0 && <Text style={styles.hint}>No paired devices found.</Text>}
      {paired && paired.length > 0 && (
        <Panel style={styles.list}>
          {paired.map((item, index) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [
                styles.device,
                index > 0 && styles.deviceDivider,
                pressed && styles.devicePressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              disabled={status === 'connecting'}
              onPress={() => connect(item)}>
              <Text style={styles.deviceName}>{item.name}</Text>
              {status === 'connecting' && device?.id === item.id ? (
                <Text style={styles.hint}>Connecting…</Text>
              ) : (
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              )}
            </Pressable>
          ))}
        </Panel>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: 20,
  },
  problem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    padding: 12,
    borderRadius: radius.control,
    backgroundColor: colors.noticeTint,
  },
  problemText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.noticeText,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    color: colors.ink,
  },
  instruction: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  settingsButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    marginTop: 20,
    borderRadius: radius.control,
    backgroundColor: colors.pine,
  },
  settingsButtonPressed: {
    backgroundColor: colors.pinePressed,
  },
  settingsButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.onPine,
  },
  sectionTitle: {
    marginTop: 32,
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
  },
  list: {
    overflow: 'hidden',
  },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 56,
    paddingHorizontal: 16,
  },
  deviceDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  devicePressed: {
    backgroundColor: colors.paper,
  },
  deviceName: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.muted,
  },
});
