import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel } from '@/components/Panel';
import { Reading } from '@/components/Reading';
import { SampleDataTag } from '@/components/SampleDataTag';
import { StressLabelTag } from '@/components/StressLabelTag';
import {
  averageIPISeconds,
  percentTimeRelaxed,
  predominantLabel,
  sampleSessions,
} from '@/data/sampleSessions';
import { colors, fonts } from '@/theme';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function SessionsScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        Session history
      </Text>
      <Text style={styles.subtitle}>All recorded sessions</Text>
      <SampleDataTag />

      <View style={styles.summary}>
        <Reading label="Sessions" value={String(sampleSessions.length)} unit="recorded" />
        <Reading
          label="Time Relaxed"
          value={`${percentTimeRelaxed(sampleSessions)}%`}
          unit="across sessions"
        />
      </View>

      <Panel>
        {sampleSessions.map((session, index) => (
          <View key={session.id} style={[styles.session, index > 0 && styles.sessionDivider]}>
            <View style={styles.sessionHeading}>
              <Text style={styles.sessionDate}>{`${session.date} · ${session.start}`}</Text>
              <StressLabelTag label={predominantLabel(session)} />
            </View>
            <View style={styles.stats}>
              <Stat label="Duration" value={`${session.durationMinutes} min`} />
              <Stat label="Avg IPI" value={`${averageIPISeconds(session).toFixed(2)}s`} />
              <Stat label="Clicks" value={session.totalClicks.toLocaleString('en-US')} />
            </View>
          </View>
        ))}
      </Panel>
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
  session: {
    gap: 12,
    padding: 16,
  },
  sessionDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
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
  },
  stat: {
    flex: 1,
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
