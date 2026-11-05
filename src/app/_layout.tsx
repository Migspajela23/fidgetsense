import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabIcon = (name: IconName) => {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={typeof color === 'string' ? color : undefined} size={size} />;
  }
  return TabIcon;
};

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs screenOptions={{ headerTitleAlign: 'center' }}>
        <Tabs.Screen name="index" options={{ title: 'Monitor', tabBarIcon: tabIcon('pulse') }} />
        <Tabs.Screen name="sessions" options={{ title: 'Sessions', tabBarIcon: tabIcon('list') }} />
        <Tabs.Screen name="share" options={{ title: 'Share', tabBarIcon: tabIcon('share-outline') }} />
      </Tabs>
    </>
  );
}
