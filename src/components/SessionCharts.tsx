import { StyleSheet, Text, View } from 'react-native';

import type { SampleMinute } from '@/data/sampleSessions';
import { colors, fonts } from '@/theme';

import { Panel } from './Panel';

const CHART_HEIGHT = 120;

const markColor = {
  Calibrating: colors.calibrating,
  Relaxed: colors.relaxed,
  Stressed: colors.stressed,
};

function Legend() {
  return (
    <View style={styles.legend}>
      {(['Relaxed', 'Stressed', 'Calibrating'] as const).map((label) => (
        <View key={label} style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: markColor[label] }]} />
          <Text style={styles.axisText}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function MinuteAxis({ minutes }: { minutes: number }) {
  return (
    <View style={styles.axis}>
      <Text style={styles.axisText}>0</Text>
      <Text style={styles.axisText}>{`${minutes} min`}</Text>
    </View>
  );
}

const describeTimeline = (minutes: SampleMinute[]) =>
  `Stress timeline: ${minutes.map((minute, index) => `minute ${index + 1} ${minute.label}`).join(', ')}`;

export function StressTimeline({ minutes }: { minutes: SampleMinute[] }) {
  return (
    <Panel style={styles.panel} accessible accessibilityLabel={describeTimeline(minutes)}>
      <Text style={styles.title}>Stress timeline</Text>
      <View style={styles.strip}>
        {minutes.map((minute, index) => (
          <View
            key={index}
            style={[styles.stripCell, { backgroundColor: markColor[minute.label] }]}
          />
        ))}
      </View>
      <MinuteAxis minutes={minutes.length} />
      <Legend />
    </Panel>
  );
}

type BarsProps = {
  minutes: SampleMinute[];
  threshold: number;
};

export function ClickFrequencyBars({ minutes, threshold }: BarsProps) {
  const peak = Math.max(...minutes.map((minute) => minute.clicksPerMinute));
  const scale = (clicksPerMinute: number) => (clicksPerMinute / peak) * CHART_HEIGHT;
  const description = `Click frequency per minute: ${minutes
    .map((minute) => minute.clicksPerMinute)
    .join(', ')}. Peak ${peak} clicks per minute. The Stressed line is at ${threshold}.`;

  return (
    <Panel style={styles.panel} accessible accessibilityLabel={description}>
      <Text style={styles.title}>Click frequency</Text>
      <Text style={styles.chartNote}>{`Peak ${peak} clicks/min`}</Text>
      <View style={styles.plot}>
        {minutes.map((minute, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              {
                height: scale(minute.clicksPerMinute),
                backgroundColor: markColor[minute.label],
              },
            ]}
          />
        ))}
        <View style={[styles.threshold, { bottom: scale(threshold) }]} />
      </View>
      <MinuteAxis minutes={minutes.length} />
      <Text style={styles.axisText}>{`Dashed line: Stressed from ${threshold} clicks/min`}</Text>
      <Legend />
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 8,
    padding: 16,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  chartNote: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  strip: {
    flexDirection: 'row',
    gap: 2,
    height: 28,
    marginTop: 4,
  },
  stripCell: {
    flex: 1,
    borderRadius: 2,
  },
  plot: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: CHART_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  bar: {
    flex: 1,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  threshold: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.ink,
  },
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  axisText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
});
