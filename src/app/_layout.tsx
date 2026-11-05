import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { DisclaimerModal } from '@/components/DisclaimerModal';
import { DeviceProvider } from '@/data/DeviceProvider';
import { colors, radius, shadow } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_BAR_HEIGHT = 72;

const tabIcon = (name: IconName) => {
  function TabIcon({ color }: { color: ColorValue }) {
    return <Ionicons name={name} color={typeof color === 'string' ? color : undefined} size={20} />;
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

  return (
    <DeviceProvider>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={({ navigation }) => ({
          header: renderHeader,
          sceneStyle: { backgroundColor: colors.slate50 },
          tabBarActiveTintColor: colors.teal600,
          tabBarInactiveTintColor: colors.slate600,
          tabBarActiveBackgroundColor: colors.teal50,
          tabBarLabelPosition: 'below-icon',
          tabBarLabelStyle: {
            fontSize: 9,
            fontWeight: '700',
            letterSpacing: 0.45,
            textTransform: 'uppercase',
          },
          tabBarItemStyle: {
            marginHorizontal: 24,
            marginVertical: 10,
            overflow: 'hidden',
            borderWidth: 1,
            borderRadius: radius.tile,
            borderColor: navigation.isFocused() ? colors.teal200 : 'transparent',
          },
          tabBarStyle: {
            ...shadow.md,
            height: TAB_BAR_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom,
            borderTopColor: colors.slate200,
          },
        })}>
        <Tabs.Screen
          name="index"
          options={{ title: 'Monitor', tabBarLabel: 'Live', tabBarIcon: tabIcon('pulse') }}
        />
        {/* Hidden with a style because a <Redirect> to an `href: null` route loops forever. */}
        <Tabs.Screen
          name="connect"
          options={{ title: 'Connect', tabBarItemStyle: { display: 'none' } }}
        />
        <Tabs.Screen
          name="sessions"
          options={{ title: 'Sessions', tabBarLabel: 'Log', tabBarIcon: tabIcon('time-outline') }}
        />
        <Tabs.Screen
          name="share"
          options={{
            title: 'Share',
            tabBarLabel: 'Export',
            tabBarIcon: tabIcon('share-social-outline'),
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
