import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { STRESSED_RATIO } from '@/data/provisionalClassifier';
import type { ReportBin } from '@/data/session';
import { colors, fonts } from '@/theme';

import { formatDuration } from './format';
import { Panel } from './Panel';

const CHART_HEIGHT = 120;

const markColor = {
  Calibrating: colors.calibrating,
  Relaxed: colors.relaxed,
  Stressed: colors.stressed,
};

/** A mark's fill. Mixed (a tie) is drawn half Relaxed, half Stressed, so it needs no extra colour. */
function MarkFill({ label, style }: { label: ReportBin['label']; style: ViewStyle }) {
  if (label !== 'Mixed') return <View style={[style, { backgroundColor: markColor[label] }]} />;
  return (
    <View style={[style, styles.split]}>
      <View style={[styles.half, { backgroundColor: colors.stressed }]} />
      <View style={[styles.half, { backgroundColor: colors.relaxed }]} />
    </View>
  );
}

function Legend({ bins }: { bins: ReportBin[] }) {
  const hasMixed = bins.some((bin) => bin.label === 'Mixed');
  return (
    <View style={styles.legend}>
      {(['Relaxed', 'Stressed', 'Calibrating'] as const).map((label) => (
        <View key={label} style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: markColor[label] }]} />
          <Text style={styles.axisText}>{label}</Text>
        </View>
      ))}
      {hasMixed && (
        <View style={styles.legendItem}>
          <MarkFill label="Mixed" style={styles.swatch} />
          <Text style={styles.axisText}>Mixed</Text>
        </View>
      )}
    </View>
  );
}

function TimeAxis({ bins, binSeconds }: { bins: ReportBin[]; binSeconds: number }) {
  return (
    <View style={styles.axis}>
      <Text style={styles.axisText}>0</Text>
      <Text style={styles.axisText}>{formatDuration(bins.length * binSeconds * 1000)}</Text>
    </View>
  );
}

const perMark = (binSeconds: number) => formatDuration(binSeconds * 1000);

/** "Calibrating for 12, then Relaxed for 3, …": runs of the same label, in order. */
function describeRuns(bins: ReportBin[]) {
  const runs: { label: string; count: number }[] = [];
  for (const bin of bins) {
    const last = runs.at(-1);
    if (last && last.label === bin.label) last.count += 1;
    else runs.push({ label: bin.label, count: 1 });
  }
  return runs.map((run) => `${run.label} for ${run.count}`).join(', then ');
}

type ChartProps = {
  bins: ReportBin[];
  binSeconds: number;
};

export function StressTimeline({ bins, binSeconds }: ChartProps) {
  return (
    <Panel
      style={styles.panel}
      accessible
      accessibilityLabel={`Stress timeline, ${perMark(binSeconds)} per mark: ${describeRuns(bins)}.`}>
      <Text style={styles.title}>Stress timeline</Text>
      <View style={styles.strip}>
        {bins.map((bin, index) => (
          <MarkFill key={index} label={bin.label} style={styles.stripCell} />
        ))}
      </View>
      <TimeAxis bins={bins} binSeconds={binSeconds} />
      <Legend bins={bins} />
    </Panel>
  );
}

type BarsProps = ChartProps & {
  /** Clicks per second; null if the session ended during calibration. */
  baselineCF: number | null;
};

export function ClickFrequencyBars({ bins, binSeconds, baselineCF }: BarsProps) {
  const peak = Math.max(...bins.map((bin) => bin.clicksPerMinute));
  const baseline = baselineCF === null ? null : Math.round(baselineCF * 60);
  const threshold = baselineCF === null ? null : Math.round(baselineCF * STRESSED_RATIO * 60);
  const top = Math.max(peak, threshold ?? 0, 1);
  const scale = (clicksPerMinute: number) => (clicksPerMinute / top) * CHART_HEIGHT;
  const reference =
    baseline === null
      ? 'No baseline: the session ended during calibration.'
      : `Baseline ${baseline} clicks/min; Stressed from ${threshold}.`;

  return (
    <Panel
      style={styles.panel}
      accessible
      accessibilityLabel={`Click frequency chart, ${perMark(binSeconds)} per bar: highest ${peak} clicks/min. ${reference}`}>
      <Text style={styles.title}>Click frequency</Text>
      <Text style={styles.chartNote}>{`Clicks per minute, ${perMark(binSeconds)} per bar · highest ${peak}`}</Text>
      <View style={styles.plot}>
        {bins.map((bin, index) => (
          <MarkFill
            key={index}
            label={bin.label}
            style={{ ...styles.bar, height: scale(bin.clicksPerMinute) }}
          />
        ))}
        {threshold !== null && <View style={[styles.threshold, { bottom: scale(threshold) }]} />}
      </View>
      <TimeAxis bins={bins} binSeconds={binSeconds} />
      <Text style={styles.axisText}>
        {threshold === null
          ? 'No Stressed line: the session ended during calibration.'
          : `Dashed line: Stressed from ${threshold} clicks/min`}
      </Text>
      <Legend bins={bins} />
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
    overflow: 'hidden',
    borderRadius: 2,
  },
  split: {
    overflow: 'hidden',
  },
  half: {
    flex: 1,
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
    overflow: 'hidden',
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
    overflow: 'hidden',
    borderRadius: 2,
  },
});
