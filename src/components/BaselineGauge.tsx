import { StyleSheet, Text, View } from 'react-native';

import { STRESSED_RATIO } from '@/data/provisionalClassifier';
import { colors, fonts } from '@/theme';

/** The gauge runs from 0× to 3× the baseline. */
const MAX_RATIO = 3;

const position = (ratio: number) => `${(Math.min(Math.max(ratio, 0), MAX_RATIO) / MAX_RATIO) * 100}%` as const;

const ticks = [
  { ratio: 0, text: '0×' },
  { ratio: 1, text: '1×' },
  { ratio: STRESSED_RATIO, text: `${STRESSED_RATIO}×` },
  { ratio: MAX_RATIO, text: `${MAX_RATIO}×` },
];

/**
 * Current click frequency compared with the person's own baseline, with the Stressed
 * zone marked. Empty (no marker) while calibrating.
 */
export function BaselineGauge({ ratio }: { ratio: number | null }) {
  const reading = ratio === null ? 'calibrating' : `${ratio.toFixed(1)} times`;
  return (
    <View
      accessible
      accessibilityLabel={`Compared with your baseline: ${reading}. Stressed from ${STRESSED_RATIO} times.`}>
      <View style={styles.track}>
        <View style={[styles.stressedZone, { left: position(STRESSED_RATIO) }]} />
        {ratio !== null && <View style={[styles.marker, { left: position(ratio) }]} />}
      </View>
      <View style={styles.ticks}>
        {ticks.map((tick) => (
          <Text
            key={tick.ratio}
            style={[
              styles.tick,
              { left: position(tick.ratio) },
              tick.ratio === 0 && styles.firstTick,
              tick.ratio === MAX_RATIO && styles.lastTick,
            ]}>
            {tick.text}
          </Text>
        ))}
      </View>
    </View>
  );
}

const TRACK_HEIGHT = 10;

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    marginVertical: 6,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  stressedZone: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    borderTopRightRadius: TRACK_HEIGHT / 2,
    borderBottomRightRadius: TRACK_HEIGHT / 2,
    backgroundColor: colors.stressedTint,
  },
  marker: {
    position: 'absolute',
    top: -6,
    width: 4,
    height: TRACK_HEIGHT + 12,
    marginLeft: -2,
    borderRadius: 2,
    backgroundColor: colors.ink,
  },
  ticks: {
    height: 18,
    marginTop: 2,
  },
  tick: {
    position: 'absolute',
    width: 80,
    marginLeft: -40,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  firstTick: {
    marginLeft: 0,
    textAlign: 'left',
  },
  lastTick: {
    marginLeft: -80,
    textAlign: 'right',
  },
});
