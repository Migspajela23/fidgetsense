import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { DeviceProvider } from '@/data/DeviceProvider';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabIcon = (name: IconName) => {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={typeof color === 'string' ? color : undefined} size={size} />;
  }
  return TabIcon;
};

export default function RootLayout() {
  return (
    <DeviceProvider>
      <StatusBar style="dark" />
      <Tabs screenOptions={{ headerTitleAlign: 'center' }}>
        <Tabs.Screen name="index" options={{ title: 'Monitor', tabBarIcon: tabIcon('pulse') }} />
        {/* Hidden with a style because a <Redirect> to an `href: null` route loops forever. */}
        <Tabs.Screen
          name="connect"
          options={{ title: 'Connect', tabBarItemStyle: { display: 'none' } }}
        />
        <Tabs.Screen name="sessions" options={{ title: 'Sessions', tabBarIcon: tabIcon('list') }} />
        <Tabs.Screen name="share" options={{ title: 'Share', tabBarIcon: tabIcon('share-outline') }} />
      </Tabs>
    </DeviceProvider>
  );
}
