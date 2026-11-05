import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel } from '@/components/Panel';
import { NO_READING, Reading } from '@/components/Reading';
import { useDevice } from '@/data/DeviceProvider';
import { colors, fonts } from '@/theme';

export default function MonitorScreen() {
  const { status, device, latestEpoch, totalClicks } = useDevice();

  if (status !== 'connected') return <Redirect href="/connect" />;

  const clicksPerMinute = latestEpoch ? String(Math.round(latestEpoch.meanCF * 60)) : NO_READING;
  const averageIPI =
    latestEpoch && !Number.isNaN(latestEpoch.meanIPI_ms)
      ? `${(latestEpoch.meanIPI_ms / 1000).toFixed(2)}s`
      : NO_READING;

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
});
