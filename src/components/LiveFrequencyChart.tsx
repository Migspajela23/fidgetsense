import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { EPOCH_SECONDS } from '@/data/dataSource';
import { STRESSED_RATIO } from '@/data/provisionalClassifier';
import type { SessionEpoch } from '@/data/session';
import { colors, fonts } from '@/theme';

import { formatDuration } from './format';
import { Panel } from './Panel';

/** 36 epochs of 5 s: the graph shows the last 3 minutes. */
export const LIVE_WINDOW_EPOCHS = 36;

const CHART_HEIGHT = 120;
/** Room above the top value for the reference-line labels. */
const TOP_PAD = 14;
const PLOT_HEIGHT = CHART_HEIGHT - TOP_PAD;

const perMinute = (clicksPerSecond: number) => Math.round(clicksPerSecond * 60);

/** Rounds up to the next multiple of 20 clicks/min, so the axis reads cleanly. */
const niceMax = (value: number) => Math.max(20, Math.ceil(value / 20) * 20);

type Props = {
  epochs: SessionEpoch[];
  /** Clicks per second, once calibration has set it. */
  baselineCF: number | null;
  totalClicks: number;
};

function describe(
  points: number[],
  baseline: number | null,
  threshold: number | null,
  missed: number,
) {
  if (points.length < 2) return 'Click frequency graph: waiting for two readings.';
  const span = formatDuration(points.length * EPOCH_SECONDS * 1000);
  let text = `Click frequency graph, last ${span}: now ${points.at(-1)} clicks/min, lowest ${Math.min(...points)}, highest ${Math.max(...points)}.`;
  if (baseline !== null) text += ` Baseline ${baseline} clicks/min; Stressed from ${threshold}.`;
  if (missed > 0) text += ` ${missed} missed ${missed === 1 ? 'reading' : 'readings'}.`;
  return text;
}

/** Index ranges of the line, split wherever readings were missed, so the line breaks there. */
function segments(epochs: SessionEpoch[]) {
  const ranges: [number, number][] = [];
  let start = 0;
  epochs.forEach((epoch, index) => {
    if (index > 0 && epoch.gapBefore > 0) {
      ranges.push([start, index - 1]);
      start = index;
    }
  });
  ranges.push([start, epochs.length - 1]);
  return ranges;
}

/** Click frequency over the last 3 minutes of the session, with the baseline and Stressed lines. */
export function LiveFrequencyChart({ epochs, baselineCF, totalClicks }: Props) {
  const [width, setWidth] = useState(0);
  const window = epochs.slice(-LIVE_WINDOW_EPOCHS);
  const points = window.map((epoch) => perMinute(epoch.meanCF));
  const missed = window.reduce((sum, epoch) => sum + epoch.gapBefore, 0);
  const baseline = baselineCF === null ? null : perMinute(baselineCF);
  const threshold = baselineCF === null ? null : perMinute(baselineCF * STRESSED_RATIO);

  const top = niceMax(Math.max(...points, threshold ?? 0) * 1.1);
  const y = (value: number) => TOP_PAD + PLOT_HEIGHT - (value / top) * PLOT_HEIGHT;
  const x = (index: number) => (points.length < 2 ? 0 : (index / (points.length - 1)) * width);
  const ready = points.length >= 2;
  const span = formatDuration(points.length * EPOCH_SECONDS * 1000);

  return (
    <Panel style={styles.panel}>
      <View style={styles.heading}>
        <Text style={styles.title}>Click frequency</Text>
        <Text style={styles.total} accessible accessibilityLabel={`Total clicks: ${totalClicks}`}>
          {`${totalClicks.toLocaleString('en-US')} total clicks`}
        </Text>
      </View>
      <Text style={styles.caption}>
        {ready ? `Clicks per minute, last ${span}` : 'The graph starts after two readings.'}
      </Text>

      <View
        style={styles.chart}
        accessible
        accessibilityLabel={describe(points, baseline, threshold, missed)}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {ready && width > 0 && (
          <>
            <Svg width={width} height={CHART_HEIGHT} viewBox={`0 0 ${width} ${CHART_HEIGHT}`}>
              <Line x1={0} x2={width} y1={y(0)} y2={y(0)} stroke={colors.line} strokeWidth={1} />
              {baseline !== null && (
                <Line
                  x1={0}
                  x2={width}
                  y1={y(baseline)}
                  y2={y(baseline)}
                  stroke={colors.muted}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
              )}
              {threshold !== null && (
                <Line
                  x1={0}
                  x2={width}
                  y1={y(threshold)}
                  y2={y(threshold)}
                  stroke={colors.stressed}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
              )}
              {segments(window).map(([from, to]) => (
                <Polyline
                  key={from}
                  points={points
                    .slice(from, to + 1)
                    .map((value, offset) => `${x(from + offset)},${y(value)}`)
                    .join(' ')}
                  fill="none"
                  stroke={colors.pine}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
              <Circle
                cx={x(points.length - 1)}
                cy={y(points.at(-1) ?? 0)}
                r={4}
                fill={colors.pine}
                stroke={colors.surface}
                strokeWidth={2}
              />
            </Svg>
            <Text style={[styles.axisValue, { top: y(top) - 2 }]}>{top}</Text>
            {baseline !== null && (
              <Text style={[styles.lineLabel, { top: y(baseline) - 16 }]}>baseline</Text>
            )}
            {threshold !== null && (
              <Text style={[styles.lineLabel, styles.stressedLabel, { top: y(threshold) - 16 }]}>
                {`Stressed from ${STRESSED_RATIO}×`}
              </Text>
            )}
          </>
        )}
      </View>
      {ready && (
        <View style={styles.axis}>
          <Text style={styles.axisText}>{`${span} ago`}</Text>
          <Text style={styles.axisText}>now</Text>
        </View>
      )}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 6,
    padding: 16,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  total: {
    fontFamily: fonts.numeric,
    fontSize: 14,
    color: colors.muted,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  chart: {
    height: CHART_HEIGHT,
    marginTop: 4,
  },
  axisValue: {
    position: 'absolute',
    left: 0,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  lineLabel: {
    position: 'absolute',
    right: 0,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  stressedLabel: {
    color: colors.stressed,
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
});
