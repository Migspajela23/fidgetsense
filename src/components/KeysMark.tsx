import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

const PRESSED_KEY = 4;

/** The app's mark: the device's six keys, with one pressed. */
export function KeysMark() {
  return (
    <View style={styles.mark} accessibilityElementsHidden importantForAccessibility="no">
      {[0, 1, 2, 3, 4, 5].map((key) => (
        <View key={key} style={[styles.key, key === PRESSED_KEY && styles.pressed]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    width: 30,
  },
  key: {
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: colors.ink,
  },
  pressed: {
    backgroundColor: colors.pine,
    transform: [{ scale: 0.75 }],
  },
});
