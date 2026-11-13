import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BaselineGauge } from '@/components/BaselineGauge';
import { formatIPI, NO_READING } from '@/components/format';
import { Panel } from '@/components/Panel';
import { Reading } from '@/components/Reading';
import { StressLabelTag } from '@/components/StressLabelTag';
import type { Classification } from '@/data/classifier';
import { EPOCH_SECONDS } from '@/data/dataSource';
import { useDevice } from '@/data/DeviceProvider';
import { BASELINE_EPOCHS } from '@/data/provisionalClassifier';
import { colors, fonts, radius } from '@/theme';

function calibrationText(classification: Classification | null) {
  if (!classification) return `${BASELINE_EPOCHS * EPOCH_SECONDS} s left`;
  if (classification.label !== 'Calibrating') return '';
  if (classification.baselineTooLow) return 'Keep clicking to finish calibrating';
  if (classification.epochsLeft === 0) return 'Finishing calibration';
  return `${classification.epochsLeft * EPOCH_SECONDS} s left`;
}

/** The current label, how it compares with the baseline, and the provisional tag. */
function StressPanel({ classification }: { classification: Classification | null }) {
  const labelled = classification && classification.label !== 'Calibrating' ? classification : null;
  return (
    <Panel style={styles.stress}>
      {labelled ? (
        <>
          <StressLabelTag label={labelled.label} size="large" />
          <Text style={styles.stressDetail}>{`${labelled.ratio.toFixed(1)}× your baseline`}</Text>
        </>
      ) : (
        <>
          <View style={styles.calibrating}>
            <Ionicons name="hourglass-outline" size={26} color={colors.muted} />
            <Text style={styles.calibratingText}>Calibrating…</Text>
          </View>
          <Text style={styles.stressDetail}>{calibrationText(classification)}</Text>
        </>
      )}
      <BaselineGauge ratio={labelled ? labelled.ratio : null} />
      <View style={styles.provisional}>
        <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
        <Text style={styles.provisionalText}>Provisional — not a trained model</Text>
      </View>
    </Panel>
  );
}

export default function MonitorScreen() {
  const { status, device, latestEpoch, latestClassification, totalClicks, endSession } =
    useDevice();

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

      <StressPanel classification={latestClassification} />
      {!latestEpoch && <Text style={styles.hint}>Waiting for the first reading…</Text>}

      <View style={styles.readings}>
        <Reading label="Frequency" value={clicksPerMinute} unit="clicks/min" />
        <Reading label="Interval" value={averageIPI} unit="avg IPI" />
      </View>

      <Panel style={styles.total} accessible accessibilityLabel={`Total clicks: ${totalClicks}`}>
        <Text style={styles.totalLabel}>Total clicks this session</Text>
        <Text style={styles.totalValue}>{totalClicks}</Text>
      </Panel>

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
  stress: {
    gap: 12,
    padding: 20,
  },
  calibrating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calibratingText: {
    fontFamily: fonts.semibold,
    fontSize: 26,
    color: colors.ink,
  },
  stressDetail: {
    marginTop: -6,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.muted,
  },
  provisional: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  provisionalText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 16,
  },
  totalLabel: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.muted,
  },
  totalValue: {
    fontFamily: fonts.numeric,
    fontSize: 20,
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
