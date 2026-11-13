import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { use, useEffect, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel } from '@/components/Panel';
import { DataSourceContext } from '@/data/DataSourceContext';
import type { PairedDevice } from '@/data/dataSource';
import { useDevice, type ConnectNotice } from '@/data/DeviceProvider';
import { colors, fonts, radius } from '@/theme';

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
        text: "Couldn't connect. Check that FidgetSense is on, then try again.",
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
  const { status, device, notice, connect } = useDevice();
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
