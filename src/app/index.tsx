import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { NO_READING, Reading } from '@/components/Reading';
import { useDevice } from '@/data/DeviceProvider';

export default function MonitorScreen() {
  const { status, device, latestEpoch, totalClicks } = useDevice();

  if (status !== 'connected') return <Redirect href="/connect" />;

  const clicksPerMinute = latestEpoch
    ? `${Math.round(latestEpoch.meanCF * 60)} clicks/min`
    : NO_READING;
  const averageIPI =
    latestEpoch && !Number.isNaN(latestEpoch.meanIPI_ms)
      ? `${Math.round(latestEpoch.meanIPI_ms)} ms`
      : NO_READING;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.status}>
        <Ionicons name="bluetooth" size={18} color="#15803d" />
        <Text style={styles.statusText}>{`Connected to ${device?.name}`}</Text>
      </View>
      {!latestEpoch && <Text style={styles.hint}>Waiting for the first reading…</Text>}
      <Reading label="Click frequency" value={clicksPerMinute} />
      <Reading label="Average IPI" value={averageIPI} />
      <Reading label="Total clicks" value={String(totalClicks)} />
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
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 15,
    color: '#15803d',
  },
  hint: {
    fontSize: 14,
    color: '#555',
  },
});
