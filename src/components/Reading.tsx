import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/theme';

import { NO_READING } from './format';
import { Panel } from './Panel';

export { NO_READING };

type Props = {
  label: string;
  value: string;
  unit: string;
};

/** One labelled number, read out by screen readers as a single item. */
export function Reading({ label, value, unit }: Props) {
  const spoken = value === NO_READING ? 'no reading' : `${value} ${unit}`;
  return (
    <Panel style={styles.panel} accessible accessibilityLabel={`${label}: ${spoken}`}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.unit}>{unit}</Text>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    padding: 16,
  },
  label: {
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.muted,
  },
  value: {
    fontFamily: fonts.numeric,
    fontSize: 34,
    color: colors.ink,
  },
  unit: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
