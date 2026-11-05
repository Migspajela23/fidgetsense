import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme';

import { BandCard } from './BandCard';

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  description: string;
};

/** Placeholder body for a screen whose real content arrives in a later ticket. */
export function ScreenStub({ icon, title, subtitle, description }: Props) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <BandCard tone="navy" icon={icon} title={title} subtitle={subtitle}>
        <Text style={styles.description}>{description}</Text>
      </BandCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.slate50,
  },
  content: {
    padding: 16,
  },
  description: {
    fontSize: 14,
    color: colors.slate500,
  },
});
