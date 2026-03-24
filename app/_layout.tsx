import React, { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppProvider, useApp } from '../src/context/AppContext';
import { Colors } from '../src/constants/theme';

export const unstable_settings = {
  anchor: '/(tabs)',
};

function RootLayoutNav() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { onboardingState, isLoading } = useApp();
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    // Only navigate once when loading is complete
    if (!isLoading && !hasNavigated) {
      setHasNavigated(true);
      
      if (!onboardingState.completed) {
        router.replace('/WelcomeScreen');
      } else {
        router.replace('/(tabs)/HomeScreen');
      }
    }
  }, [isLoading, onboardingState.completed, hasNavigated, router]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen 
          name="WelcomeScreen" 
          options={{ 
            headerShown: false,
            animation: 'fade',
          }} 
        />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="AddMedicine" 
          options={{ 
            presentation: 'modal',
            title: 'Add Medicine',
          }} 
        />
        <Stack.Screen 
          name="EditMedicine" 
          options={{ 
            presentation: 'modal',
            title: 'Edit Medicine',
          }} 
        />
        <Stack.Screen 
          name="MedicineDetails" 
          options={{ 
            title: 'Medicine Details',
          }} 
        />
        <Stack.Screen 
          name="MedicineList" 
          options={{ 
            title: 'All Medicines',
          }} 
        />
        <Stack.Screen 
          name="AddProfile" 
          options={{ 
            presentation: 'modal',
            title: 'Add Profile',
          }} 
        />
        <Stack.Screen 
          name="EmergencyContacts" 
          options={{ 
            title: 'Emergency Contacts',
          }} 
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootLayoutNav />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
});
