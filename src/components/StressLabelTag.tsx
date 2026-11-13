import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionLabel } from '@/data/session';
import { colors, fonts } from '@/theme';

const appearance = {
  Relaxed: { icon: 'leaf-outline', color: colors.relaxed },
  Stressed: { icon: 'flash-outline', color: colors.stressed },
  Mixed: { icon: 'contrast-outline', color: colors.muted },
  'Calibration only': { icon: 'hourglass-outline', color: colors.muted },
} as const;

type Props = {
  label: SessionLabel;
  size?: 'small' | 'large';
};

/** The label always pairs an icon with text, so it never relies on colour alone. */
export function StressLabelTag({ label, size = 'small' }: Props) {
  const { icon, color } = appearance[label];
  const large = size === 'large';
  return (
    <View style={[styles.tag, large && styles.largeTag]}>
      <Ionicons name={icon} size={large ? 26 : 15} color={color} />
      <Text style={[styles.text, large && styles.largeText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  largeTag: {
    gap: 8,
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
  largeText: {
    fontFamily: fonts.semibold,
    fontSize: 26,
  },
});
