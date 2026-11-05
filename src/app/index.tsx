import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BandCard } from '@/components/BandCard';
import { NO_READING, Reading } from '@/components/Reading';
import { useDevice } from '@/data/DeviceProvider';
import { colors } from '@/theme';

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
      <BandCard
        tone="live"
        title="Live monitoring"
        accessory={
          <View style={styles.pill} accessible accessibilityLabel={`Connected to ${device?.name}`}>
            <Ionicons name="bluetooth" size={14} color={colors.white} />
            <Text style={styles.pillText}>Connected</Text>
          </View>
        }>
        <View style={styles.total} accessible accessibilityLabel={`Total clicks: ${totalClicks}`}>
          <Text style={styles.totalValue}>{totalClicks}</Text>
          <Text style={styles.totalLabel}>TOTAL CLICKS</Text>
        </View>
        {!latestEpoch && <Text style={styles.hint}>Waiting for the first reading…</Text>}
      </BandCard>

      <View style={styles.readings}>
        <Reading
          icon="flash-outline"
          tileColor={colors.teal500}
          label="Frequency"
          value={clicksPerMinute}
          unit="clicks/min"
        />
        <Reading
          icon="timer-outline"
          tileColor={colors.emerald500}
          label="Interval"
          value={averageIPI}
          unit="avg IPI"
        />
      </View>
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
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.white,
  },
  total: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  totalValue: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.emerald500,
  },
  totalLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
    color: colors.slate500,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    color: colors.slate500,
  },
  readings: {
    flexDirection: 'row',
    gap: 12,
  },
});
