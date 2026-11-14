import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatDuration, formatIPI, formatStart, NO_READING } from '@/components/format';
import { Panel } from '@/components/Panel';
import { Reading } from '@/components/Reading';
import { StressLabelTag } from '@/components/StressLabelTag';
import { useDevice } from '@/data/DeviceProvider';
import {
  averageIPI,
  predominantLabel,
  sessionDuration,
  timeRelaxed,
  totalClicks,
  type Session,
} from '@/data/session';
import { colors, fonts } from '@/theme';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SessionRow({ session, first }: { session: Session; first: boolean }) {
  const start = formatStart(session.startedAt);
  const duration = formatDuration(sessionDuration(session));
  const ipi = formatIPI(averageIPI(session.epochs));
  const clicks = totalClicks(session.epochs);
  const spokenIPI = ipi === NO_READING ? 'none' : ipi;
  const label = predominantLabel(session.epochs);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.session,
        !first && styles.sessionDivider,
        pressed && styles.sessionPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Session ${session.id}, ${start}, ${duration}, average interval ${spokenIPI}, ${clicks} clicks, ${label}`}
      accessibilityHint="Opens its report"
      onPress={() => router.navigate({ pathname: '/share', params: { session: session.id } })}>
      <View style={styles.sessionHeading}>
        <Text style={styles.sessionDate}>{start}</Text>
        <StressLabelTag label={label} />
      </View>
      <View style={styles.stats}>
        <Stat label="Duration" value={duration} />
        <Stat label="Avg IPI" value={ipi} />
        <Stat label="Clicks" value={clicks.toLocaleString('en-US')} />
      </View>
    </Pressable>
  );
}

export default function SessionsScreen() {
  const { sessions } = useDevice();
  const relaxedShare = timeRelaxed(sessions);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        Session history
      </Text>
      <Text style={styles.subtitle}>All recorded sessions</Text>

      <View style={styles.summary}>
        <Reading label="Sessions" value={String(sessions.length)} unit="recorded" />
        <Reading
          label="Time Relaxed"
          value={Number.isNaN(relaxedShare) ? NO_READING : `${Math.round(relaxedShare * 100)}%`}
          unit="across sessions"
        />
      </View>

      {sessions.length === 0 ? (
        <Panel style={styles.empty}>
          <Text style={styles.emptyTitle}>No sessions yet.</Text>
          <Text style={styles.emptyText}>
            {
              "A session starts when you connect FidgetSense. Sessions shorter than 30 seconds aren't saved, and sessions are cleared when the app closes."
            }
          </Text>
        </Panel>
      ) : (
        <Panel>
          {sessions.map((session, index) => (
            <SessionRow key={session.id} session={session} first={index === 0} />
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
  summary: {
    flexDirection: 'row',
    gap: 12,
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
  session: {
    gap: 12,
    padding: 16,
  },
  sessionDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  sessionPressed: {
    backgroundColor: colors.paper,
  },
  sessionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sessionDate: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  stats: {
    flexDirection: 'row',
    gap: 20,
  },
  stat: {
    flexGrow: 1,
    flexShrink: 0,
  },
  statValue: {
    fontFamily: fonts.numeric,
    fontSize: 16,
    color: colors.ink,
  },
  statLabel: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
});
