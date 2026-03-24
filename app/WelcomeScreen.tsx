import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppButton } from '../src/components/common';
import { useApp } from '../src/context/AppContext';
import { Colors, FontSizes, Spacing } from '../src/constants/theme';

const slides = [
  {
    title: 'Welcome to Smart Medicine Reminder',
    description: 'Never miss your important medicines again. Set reminders and stay healthy.',
    icon: '💊',
  },
  {
    title: 'Keep Your Family Safe',
    description: 'Manage medicines for your parents, children, or anyone in your family.',
    icon: '👨‍👩‍👧‍👦',
  },
  {
    title: 'Easy to Use',
    description: 'Simple and friendly interface designed for everyone, especially for elders.',
    icon: '✨',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleNext = async () => {
    if (currentSlide < slides.length - 1) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      setCurrentSlide(currentSlide + 1);
    } else {
      await completeOnboarding();
      router.replace('/(tabs)/HomeScreen');
    }
  };

  const handleSkip = async () => {
    await completeOnboarding();
    router.replace('/(tabs)/HomeScreen');
  };

  const slide = slides[currentSlide];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.skipContainer}>
        {currentSlide < slides.length - 1 && (
          <Text style={styles.skipText} onPress={handleSkip}>
            Skip
          </Text>
        )}
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{slide.icon}</Text>
        </View>
        
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </Animated.View>

      <View style={styles.pagination}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              currentSlide === index && styles.activeDot,
            ]}
          />
        ))}
      </View>

      <View style={styles.buttonContainer}>
        <AppButton
          title={currentSlide === slides.length - 1 ? "Get Started" : "Next"}
          onPress={handleNext}
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  skipContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  skipText: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  icon: {
    fontSize: 60,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: Colors.light.text,
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 32,
  },
  description: {
    fontSize: FontSizes.lg,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: Spacing.md,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.light.border,
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: Colors.light.primary,
    width: 24,
  },
  buttonContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  button: {
    width: '100%',
  },
});