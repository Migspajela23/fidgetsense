import Ionicons from '@expo/vector-icons/Ionicons';
import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';
import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans';
import { useFonts } from 'expo-font';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { DisclaimerModal } from '@/components/DisclaimerModal';
import { DeviceProvider } from '@/data/DeviceProvider';
import { colors, fonts } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_BAR_HEIGHT = 64;

/** The selected tab gets a filled icon, so selection doesn't rely on colour alone. */
const tabIcon = (idle: IconName, selected: IconName) => {
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return (
      <Ionicons
        name={focused ? selected : idle}
        color={typeof color === 'string' ? color : undefined}
        size={24}
      />
    );
  }
  return TabIcon;
};

function renderHeader() {
  return <AppHeader />;
}

export default function RootLayout() {
  const insets = useSafeAreaInsets();
  // Not stored, so the notice shows on every launch.
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexMono_500Medium,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <DeviceProvider>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          header: renderHeader,
          sceneStyle: { backgroundColor: colors.paper },
          tabBarActiveTintColor: colors.pine,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelPosition: 'below-icon',
          tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
          tabBarStyle: {
            height: TAB_BAR_HEIGHT + insets.bottom,
            paddingTop: 6,
            paddingBottom: insets.bottom + 6,
            backgroundColor: colors.surface,
            borderTopColor: colors.line,
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Monitor',
            tabBarLabel: 'Live',
            tabBarIcon: tabIcon('pulse-outline', 'pulse'),
          }}
        />
        {/* Hidden with a style because a <Redirect> to an `href: null` route loops forever. */}
        <Tabs.Screen
          name="connect"
          options={{ title: 'Connect', tabBarItemStyle: { display: 'none' } }}
        />
        <Tabs.Screen
          name="sessions"
          options={{
            title: 'Sessions',
            tabBarLabel: 'Log',
            tabBarIcon: tabIcon('time-outline', 'time'),
          }}
        />
        <Tabs.Screen
          name="share"
          options={{
            title: 'Share',
            tabBarLabel: 'Export',
            tabBarIcon: tabIcon('share-social-outline', 'share-social'),
          }}
        />
      </Tabs>
      <DisclaimerModal
        visible={!disclaimerAccepted}
        onAccept={() => setDisclaimerAccepted(true)}
      />
    </DeviceProvider>
  );
}
