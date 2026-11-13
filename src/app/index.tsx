import { Redirect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatIPI, NO_READING } from '@/components/format';
import { Panel } from '@/components/Panel';
import { Reading } from '@/components/Reading';
import { useDevice } from '@/data/DeviceProvider';
import { colors, fonts, radius } from '@/theme';

export default function MonitorScreen() {
  const { status, device, latestEpoch, totalClicks, endSession } = useDevice();

  if (status !== 'connected') return <Redirect href="/connect" />;

  const clicksPerMinute = latestEpoch ? String(Math.round(latestEpoch.meanCF * 60)) : NO_READING;
  const averageIPI = latestEpoch ? formatIPI(latestEpoch.meanIPI_ms) : NO_READING;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.status} accessible accessibilityLabel={`Connected to ${device?.name}`}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText} numberOfLines={1}>
          {`Connected · ${device?.name}`}
        </Text>
      </View>

      <Panel style={styles.hero} accessible accessibilityLabel={`Total clicks: ${totalClicks}`}>
        <Text style={styles.heroLabel}>Total clicks</Text>
        <Text style={styles.heroValue}>{totalClicks}</Text>
      </Panel>
      {!latestEpoch && <Text style={styles.hint}>Waiting for the first reading…</Text>}

      <View style={styles.readings}>
        <Reading label="Frequency" value={clicksPerMinute} unit="clicks/min" />
        <Reading label="Interval" value={averageIPI} unit="avg IPI" />
      </View>

      <Pressable
        style={({ pressed }) => [styles.endButton, pressed && styles.endButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="End session"
        onPress={endSession}>
        <Text style={styles.endButtonText}>End session</Text>
      </Pressable>
      <Text style={styles.footnote}>{"Sessions shorter than 30 seconds aren't saved."}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.pine,
  },
  statusText: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.pine,
  },
  hero: {
    padding: 20,
  },
  heroLabel: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
  },
  heroValue: {
    marginTop: 6,
    fontFamily: fonts.numeric,
    fontSize: 72,
    lineHeight: 84,
    color: colors.ink,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.muted,
  },
  readings: {
    flexDirection: 'row',
    gap: 12,
  },
  endButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
    backgroundColor: colors.surface,
  },
  endButtonPressed: {
    backgroundColor: colors.paper,
  },
  endButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.ink,
  },
  footnote: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
