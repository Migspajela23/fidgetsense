import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { use, useEffect, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel } from '@/components/Panel';
import { ClockContext } from '@/data/ClockContext';
import { DataSourceContext } from '@/data/DataSourceContext';
import type { DiscoveryProblem, NearbyDevice } from '@/data/dataSource';
import { useDevice, type ConnectNotice } from '@/data/DeviceProvider';
import { openBluetoothSettings } from '@/platform/bluetoothSettings';
import { colors, fonts, radius } from '@/theme';

/** How long one scan for nearby devices runs. */
const SCAN_MS = 15_000;

const problemText: Record<DiscoveryProblem, string> = {
  'bluetooth-off': 'Bluetooth is off. Turn it on to find FidgetSense.',
  'permission-denied': 'FidgetSense needs permission to find nearby devices.',
  unsupported: "This phone doesn't support Bluetooth Low Energy.",
  'scan-failed': "Couldn't search for devices. Wait a moment, then try again.",
};

const sessionText = {
  saved: 'Your session was saved to Log.',
  'too-short': "The session was under 30 seconds, so it wasn't saved.",
  none: 'Connect again to continue.',
};

type NoticeView = {
  text: string;
  tone: 'problem' | 'info';
  icon: ComponentProps<typeof Ionicons>['name'];
};

function describe(notice: ConnectNotice): NoticeView {
  switch (notice.kind) {
    case 'connect-failed':
      return {
        text: notice.reason ?? "Couldn't connect. Check that FidgetSense is on, then try again.",
        tone: 'problem',
        icon: 'alert-circle-outline',
      };
    case 'disconnected':
      return {
        text: `FidgetSense disconnected. ${sessionText[notice.session]}`,
        tone: 'problem',
        icon: 'alert-circle-outline',
      };
    case 'ended':
      return notice.session === 'saved'
        ? { text: 'Session saved to Log.', tone: 'info', icon: 'checkmark-circle-outline' }
        : {
            text:
              notice.session === 'too-short'
                ? "Session ended. It was under 30 seconds, so it wasn't saved."
                : 'Session ended.',
            tone: 'info',
            icon: 'information-circle-outline',
          };
  }
}

export default function ConnectScreen() {
  const source = use(DataSourceContext);
  const clock = use(ClockContext);
  const { status, device, notice, connect } = useDevice();
  const [found, setFound] = useState<NearbyDevice[]>([]);
  const [problem, setProblem] = useState<DiscoveryProblem | null>(null);
  const [scanning, setScanning] = useState(true);
  // Bumped to restart discovery: Try again, Scan again.
  const [attempt, setAttempt] = useState(0);

  const scanAgain = () => {
    setFound([]);
    setProblem(null);
    setScanning(true);
    setAttempt((current) => current + 1);
  };

  useEffect(() => {
    const stopDiscovery = source.discover((event) => {
      if (event.kind === 'problem') {
        setProblem(event.problem);
        return;
      }
      setProblem(null);
      setFound((current) =>
        current.some((item) => item.id === event.device.id) ? current : [...current, event.device],
      );
    });
    // Scanning costs battery, so it stops after a while; the user can scan again.
    const stopTimer = clock.every(SCAN_MS, () => {
      stopTimer();
      stopDiscovery();
      setScanning(false);
    });
    return () => {
      stopTimer();
      stopDiscovery();
    };
  }, [source, clock, attempt]);

  if (status === 'connected') return <Redirect href="/" />;

  const shown = notice && describe(notice);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {shown && (
        <View style={[styles.notice, shown.tone === 'problem' ? styles.problem : styles.info]}>
          <Ionicons
            name={shown.icon}
            size={20}
            color={shown.tone === 'problem' ? colors.noticeText : colors.pine}
          />
          <Text style={[styles.noticeText, shown.tone === 'problem' && styles.problemText]}>
            {shown.text}
          </Text>
        </View>
      )}

      <Text style={styles.title} accessibilityRole="header">
        Connect device
      </Text>
      <Text style={styles.instruction}>{"Turn on Bluetooth and your FidgetSense. It appears below when it's nearby."}</Text>

      {/* Does nothing on the web or iPhone. */}
      <Pressable
        style={({ pressed }) => [styles.settingsButton, pressed && styles.settingsButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Open Bluetooth settings"
        onPress={openBluetoothSettings}>
        <Text style={styles.settingsButtonText}>Open Bluetooth settings</Text>
      </Pressable>

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Nearby devices
      </Text>
      {problem && <Text style={styles.hint}>{problemText[problem]}</Text>}
      {problem && problem !== 'unsupported' && (
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.devicePressed]}
          accessibilityRole="button"
          accessibilityLabel="Try again"
          onPress={scanAgain}>
          <Text style={styles.secondaryButtonText}>Try again</Text>
        </Pressable>
      )}
      {!problem && found.length === 0 && (
        <Text style={styles.hint}>
          {scanning ? 'Looking for FidgetSense…' : 'No FidgetSense found nearby.'}
        </Text>
      )}
      {found.length > 0 && (
        <Panel style={styles.list}>
          {found.map((item, index) => (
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
      {!scanning && !problem && (
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.devicePressed]}
          accessibilityRole="button"
          accessibilityLabel="Scan again"
          onPress={scanAgain}>
          <Text style={styles.secondaryButtonText}>Scan again</Text>
        </Pressable>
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
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    padding: 12,
    borderRadius: radius.control,
  },
  problem: {
    backgroundColor: colors.noticeTint,
  },
  info: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  noticeText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  problemText: {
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
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
    backgroundColor: colors.surface,
  },
  secondaryButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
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
