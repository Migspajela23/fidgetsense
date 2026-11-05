import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { brandGradient, colors, radius, shadow } from '@/theme';

type LiveProps = {
  tone: 'live';
  title: string;
  /** Shown at the right end of the band. */
  accessory: ReactNode;
};

type NavyProps = {
  tone: 'navy';
  title: string;
  subtitle: string;
  icon: ComponentProps<typeof Ionicons>['name'];
};

/** A bordered card topped with a title band: gradient for live data, navy otherwise. */
export function BandCard({ children, ...band }: PropsWithChildren<LiveProps | NavyProps>) {
  return (
    <View style={styles.card}>
      {band.tone === 'live' ? (
        <LinearGradient
          colors={brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.band, styles.liveBand]}>
          <View style={styles.liveTitle}>
            <View style={styles.dot} />
            <Text style={styles.liveTitleText} accessibilityRole="header">
              {band.title}
            </Text>
          </View>
          {band.accessory}
        </LinearGradient>
      ) : (
        <View style={[styles.band, styles.navyBand]}>
          <Ionicons name={band.icon} size={20} color={colors.teal400} />
          <View>
            <Text style={styles.navyTitle} accessibilityRole="header">
              {band.title}
            </Text>
            <Text style={styles.subtitle}>{band.subtitle}</Text>
          </View>
        </View>
      )}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...shadow.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.slate200,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  liveBand: {
    justifyContent: 'space-between',
  },
  liveTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  liveTitleText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.white,
  },
  navyBand: {
    gap: 8,
    backgroundColor: colors.slate900,
  },
  navyTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.35,
    textTransform: 'uppercase',
    color: colors.white,
  },
  subtitle: {
    fontSize: 12,
    color: colors.slate400,
  },
  body: {
    padding: 16,
    gap: 12,
  },
});
