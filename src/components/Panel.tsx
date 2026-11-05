import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius } from '@/theme';

/** The one container surface. Don't nest panels: separate rows with a line instead. */
export function Panel({ style, ...props }: ViewProps) {
  return <View style={[styles.panel, style]} {...props} />;
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
  },
});
