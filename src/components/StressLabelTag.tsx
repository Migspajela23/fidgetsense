import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { StressLabel } from '@/data/sampleSessions';
import { colors, fonts } from '@/theme';

const appearance = {
  Relaxed: { icon: 'leaf-outline', color: colors.relaxed },
  Stressed: { icon: 'flash-outline', color: colors.stressed },
} as const;

/** The label always pairs an icon with text, so it never relies on colour alone. */
export function StressLabelTag({ label }: { label: StressLabel }) {
  const { icon, color } = appearance[label];
  return (
    <View style={styles.tag}>
      <Ionicons name={icon} size={15} color={color} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
});
