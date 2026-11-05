import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

/** Marks made-up data, so nobody reads it as a real recording. */
export function SampleDataTag() {
  return (
    <View style={styles.tag}>
      <Text style={styles.text}>Sample data</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.control,
    backgroundColor: colors.noticeTint,
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.noticeText,
  },
});
