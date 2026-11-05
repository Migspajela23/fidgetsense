import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

import { KeysMark } from './KeysMark';

export function AppHeader() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
      <KeysMark />
      <Text style={styles.name} accessibilityRole="header">
        FidgetSense
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: colors.paper,
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    color: colors.ink,
  },
});
