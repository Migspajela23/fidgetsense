import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatDuration, formatStart, NO_READING } from '@/components/format';
import { Panel } from '@/components/Panel';
import { ClickFrequencyBars, StressTimeline } from '@/components/SessionCharts';
import { StressLabelTag } from '@/components/StressLabelTag';
import { useDevice } from '@/data/DeviceProvider';
import { EPOCH_SECONDS } from '@/data/dataSource';
import {
  deviceRestarts,
  missedEpochs,
  predominantLabel,
  reportBins,
  sessionDuration,
  timeRelaxed,
} from '@/data/session';
import { colors, fonts, radius } from '@/theme';

type FactProps = {
  label: string;
  /** What a screen reader says for the value. */
  spoken: string;
  first?: boolean;
  children: ReactNode;
};

/** One row of the report, read out as "Label: value". */
function Fact({ label, spoken, first, children }: FactProps) {
  return (
    <View
      style={[styles.fact, !first && styles.factDivider]}
      accessible
      accessibilityLabel={`${label}: ${spoken}`}>
      <Text style={styles.factLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function ShareScreen() {
  const { sessions } = useDevice();
  const params = useLocalSearchParams<{ session?: string }>();
  const latest = sessions[0];
  const session = sessions.find((saved) => saved.id === params.session) ?? latest;

  if (!session) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          Report
        </Text>
        <Panel style={styles.empty}>
          <Text style={styles.emptyTitle}>No sessions to report yet.</Text>
          <Text style={styles.emptyText}>
            Record a session of 30 seconds or more, and its report appears here.
          </Text>
        </Panel>
      </ScrollView>
    );
  }

  const relaxedShare = timeRelaxed([session]);
  const relaxed = Number.isNaN(relaxedShare) ? NO_READING : `${Math.round(relaxedShare * 100)}%`;
  const duration = formatDuration(sessionDuration(session));
  const label = predominantLabel(session.epochs);
  const { bins, binSeconds } = reportBins(session.epochs);
  const missed = missedEpochs(session.epochs);
  const missedText = `${missed} (${formatDuration(missed * EPOCH_SECONDS * 1000)})`;
  const restarts = deviceRestarts(session.epochs);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        Report
      </Text>
      <Text style={styles.subtitle}>{formatStart(session.startedAt)}</Text>
      {session !== latest && (
        <Pressable
          style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
          accessibilityRole="button"
          accessibilityLabel="Show the latest session"
          onPress={() => router.setParams({ session: latest.id })}>
          <Text style={styles.linkText}>Show the latest session</Text>
        </Pressable>
      )}

      <Panel>
        <Fact label="Session ID" spoken={session.id} first>
          <Text style={styles.factValue}>{session.id}</Text>
        </Fact>
        <Fact label="Device" spoken={session.deviceLabel}>
          <Text style={styles.factValue}>{session.deviceLabel}</Text>
        </Fact>
        <Fact label="Duration" spoken={duration}>
          <Text style={styles.factValue}>{duration}</Text>
        </Fact>
        <Fact label="Predominant label" spoken={label}>
          <StressLabelTag label={label} />
        </Fact>
        <Fact label="Time Relaxed" spoken={relaxed === NO_READING ? 'no reading' : relaxed}>
          <Text style={styles.factValue}>{relaxed}</Text>
        </Fact>
        {/* Shown only when they happened, so a clean recording stays short. */}
        {missed > 0 && (
          <Fact label="Missed readings" spoken={missedText}>
            <Text style={styles.factValue}>{missedText}</Text>
          </Fact>
        )}
        {restarts > 0 && (
          <Fact label="Device restarts" spoken={String(restarts)}>
            <Text style={styles.factValue}>{restarts}</Text>
          </Fact>
        )}
      </Panel>

      {/* Does nothing yet. Step 2 exports the report with expo-print and expo-sharing. */}
      <Pressable
        style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Share report"
        onPress={() => {}}>
        <Text style={styles.shareButtonText}>Share report</Text>
      </Pressable>
      <Text style={styles.shareNote}>Sharing comes with the version for the real device.</Text>

      {bins.length > 0 && (
        <>
          <StressTimeline bins={bins} binSeconds={binSeconds} />
          <ClickFrequencyBars bins={bins} binSeconds={binSeconds} baselineCF={session.baselineCF} />
        </>
      )}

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
  link: {
    alignSelf: 'flex-start',
    minHeight: 32,
    justifyContent: 'center',
  },
  linkPressed: {
    opacity: 0.6,
  },
  linkText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.pine,
    textDecorationLine: 'underline',
  },
  empty: {
    gap: 6,
    padding: 16,
  },
  emptyTitle: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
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
  shareNote: {
    marginTop: -6,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  footnote: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
