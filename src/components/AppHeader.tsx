import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brandGradient, colors, radius, shadow } from '@/theme';

export function AppHeader() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <LinearGradient
        colors={brandGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.logo}>
        <Ionicons name="pulse" size={20} color={colors.white} />
      </LinearGradient>
      <View>
        <Text style={styles.name} accessibilityRole="header">
          FidgetSense
        </Text>
        <Text style={styles.tagline}>STRESS MONITORING PLATFORM</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    ...shadow.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate200,
  },
  logo: {
    ...shadow.md,
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: radius.card,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.slate900,
  },
  tagline: {
    fontSize: 10,
    letterSpacing: 0.25,
    color: colors.slate500,
  },
});
