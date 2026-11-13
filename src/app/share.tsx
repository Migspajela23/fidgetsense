import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel } from '@/components/Panel';
import { SampleDataTag } from '@/components/SampleDataTag';
import { ClickFrequencyBars, StressTimeline } from '@/components/SessionCharts';
import { StressLabelTag } from '@/components/StressLabelTag';
import { samplePredominantLabel, sampleReport, sampleThreshold } from '@/data/sampleReport';
import { colors, fonts, radius } from '@/theme';

function Fact({ label, first, children }: { label: string; first?: boolean; children: ReactNode }) {
  return (
    <View style={[styles.fact, !first && styles.factDivider]}>
      <Text style={styles.factLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function ShareScreen() {
  const { session, deviceLabel, minutes } = sampleReport;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        Report
      </Text>
      <Text style={styles.subtitle}>{`${session.date} · ${session.start}`}</Text>
      <SampleDataTag />

      <Panel>
        <Fact label="Session ID" first>
          <Text style={styles.factValue}>{session.id}</Text>
        </Fact>
        <Fact label="Device">
          <Text style={styles.factValue}>{deviceLabel}</Text>
        </Fact>
        <Fact label="Duration">
          <Text style={styles.factValue}>{`${session.durationMinutes} min`}</Text>
        </Fact>
        <Fact label="Predominant label">
          <StressLabelTag label={samplePredominantLabel} />
        </Fact>
      </Panel>

      {/* Does nothing yet. Step 2 exports the report with expo-print and expo-sharing. */}
      <Pressable
        style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Share report"
        onPress={() => {}}>
        <Text style={styles.shareButtonText}>Share report</Text>
      </Pressable>

      <StressTimeline minutes={minutes} />
      <ClickFrequencyBars minutes={minutes} threshold={sampleThreshold} />

      <Text style={styles.footnote}>
        Provisional — not a trained model. Not a diagnostic output.
      </Text>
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
    padding: 20,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    color: colors.ink,
  },
  subtitle: {
    marginTop: -10,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.muted,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 16,
  },
  factDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  factLabel: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.muted,
  },
  factValue: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
  shareButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: radius.control,
    backgroundColor: colors.pine,
  },
  shareButtonPressed: {
    backgroundColor: colors.pinePressed,
  },
  shareButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.onPine,
  },
  footnote: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
