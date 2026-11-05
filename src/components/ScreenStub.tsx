import { ScrollView, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/theme';

import { Panel } from './Panel';

type Props = {
  title: string;
  subtitle: string;
  description: string;
};

/** Placeholder body for a screen whose real content arrives in a later ticket. */
export function ScreenStub({ title, subtitle, description }: Props) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <Panel style={styles.panel}>
        <Text style={styles.description}>{description}</Text>
      </Panel>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: 20,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    color: colors.ink,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.muted,
  },
  panel: {
    marginTop: 20,
    padding: 16,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
});
