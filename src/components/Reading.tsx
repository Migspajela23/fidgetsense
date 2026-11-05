import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadow } from '@/theme';

export const NO_READING = '—';

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  tileColor: string;
  label: string;
  value: string;
  unit: string;
};

/** One labelled number on Monitor, read out by screen readers as a single item. */
export function Reading({ icon, tileColor, label, value, unit }: Props) {
  const spoken = value === NO_READING ? 'no reading' : `${value} ${unit}`;
  return (
    <View style={styles.card} accessible accessibilityLabel={`${label}: ${spoken}`}>
      <View style={styles.heading}>
        <View style={[styles.tile, { backgroundColor: tileColor }]}>
          <Ionicons name={icon} size={16} color={colors.white} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.unit}>{unit}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...shadow.md,
    flex: 1,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.slate200,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: radius.tile,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.slate500,
  },
  value: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.slate900,
  },
  unit: {
    marginTop: 4,
    fontSize: 10,
    letterSpacing: 0.25,
    color: colors.slate400,
  },
});
