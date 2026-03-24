import { Tabs } from 'expo-router';
import React from 'react';
import { View, StyleSheet } from 'react-native';

import { Colors } from '../../src/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    HomeScreen: 'home',
    HistoryScreen: 'document-text',
    ProfilesScreen: 'people',
    SettingsScreen: 'settings',
  };
  
  return (
    <View style={styles.iconContainer}>
      <Ionicons 
        name={icons[name] as any} 
        size={24} 
        color={focused ? Colors.light.primary : Colors.light.textLight} 
      />
    </View>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textLight,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          height: 80,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: theme.card,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      }}>
      <Tabs.Screen
        name="HomeScreen"
        options={{
          title: 'Home',
          headerTitle: 'Smart Medicine Reminder',
          tabBarIcon: ({ focused }) => <TabIcon name="HomeScreen" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="HistoryScreen"
        options={{
          title: 'History',
          headerTitle: 'Medicine History',
          tabBarIcon: ({ focused }) => <TabIcon name="HistoryScreen" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="ProfilesScreen"
        options={{
          title: 'Family',
          headerTitle: 'Family Profiles',
          tabBarIcon: ({ focused }) => <TabIcon name="ProfilesScreen" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="SettingsScreen"
        options={{
          title: 'Settings',
          headerTitle: 'Settings',
          tabBarIcon: ({ focused }) => <TabIcon name="SettingsScreen" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
