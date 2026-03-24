import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { Colors, BorderRadius, FontSizes, Spacing } from '../../src/constants/theme';
import { speakMedicineReminder } from '../../src/services/voice';
import { requestNotificationPermissions, showDelayedNotification } from '../../src/services/notifications';

interface SettingItemProps {
  title: string;
  subtitle?: string;
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  onPress?: () => void;
  showArrow?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  title,
  subtitle,
  value,
  onValueChange,
  onPress,
  showArrow = false,
}) => (
  <TouchableOpacity
    style={styles.settingItem}
    onPress={onPress}
    disabled={!onPress && !onValueChange}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={styles.settingContent}>
      <Text style={styles.settingTitle}>{title}</Text>
      {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
    </View>
    {onValueChange && value !== undefined && (
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.light.border, true: Colors.light.primary + '60' }}
        thumbColor={value ? Colors.light.primary : Colors.light.textLight}
      />
    )}
    {showArrow && <Text style={styles.arrow}>›</Text>}
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, updateSettings, resetAllData, emergencyContacts } = useApp();

  const handleToggleNotifications = (value: boolean) => {
    updateSettings({ notificationsEnabled: value });
  };

  const handleToggleVoice = (value: boolean) => {
    updateSettings({ voiceDefault: value });
  };

  const handleToggleDarkMode = (value: boolean) => {
    updateSettings({ darkMode: value });
  };

  const handleTestVoiceReminder = async () => {
    Alert.alert(
      'Test Voice Reminder',
      'This will speak a test message to verify the voice feature works.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Test',
          onPress: async () => {
            await speakMedicineReminder('Napa 500', 'one tablet');
          },
        },
      ]
    );
  };

  const handleTestNotification = async () => {
    // Request permissions first
    const hasPermission = await requestNotificationPermissions();
    
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Please enable notifications in your device settings.');
      return;
    }
    
    Alert.alert(
      'Test Local Notification',
      'A notification will appear in 5 seconds. Check your console for logs.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: async () => {
            const id = await showDelayedNotification(
              '🔔 Test Notification',
              'This is a test notification from Smart Medicine Reminder!',
              5,
              { test: true, type: 'test_notification' }
            );
            
            if (id) {
              Alert.alert('Success', 'Notification scheduled! Check in 5 seconds.');
            } else {
              Alert.alert('Error', 'Failed to schedule notification.');
            }
          },
        },
      ]
    );
  };

  const handleResetData = () => {
    Alert.alert(
      'Reset All Data',
      'This will delete all profiles, medicines, history, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            Alert.alert('Success', 'All data has been reset.');
          },
        },
      ]
    );
  };

  const handleEmergencyCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          
          <SettingItem
            title="Notifications"
            subtitle="Receive medicine reminders"
            value={settings.notificationsEnabled}
            onValueChange={handleToggleNotifications}
          />
          
          <SettingItem
            title="Voice Reminders"
            subtitle="Speak medicine names when reminding"
            value={settings.voiceDefault}
            onValueChange={handleToggleVoice}
          />
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleTestVoiceReminder}
            activeOpacity={0.7}
          >
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>🔊 Test Voice Reminder</Text>
              <Text style={styles.settingSubtitle}>Tap to hear a test message</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleTestNotification}
            activeOpacity={0.7}
          >
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>🔔 Test Notification</Text>
              <Text style={styles.settingSubtitle}>Schedule a notification in 5 seconds</Text>
            </View>
          </TouchableOpacity>
          
          <SettingItem
            title="Dark Mode"
            subtitle="Use dark theme (coming soon)"
            value={settings.darkMode}
            onValueChange={handleToggleDarkMode}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <SettingItem
            title="Emergency Contacts"
            subtitle={`${emergencyContacts.length} contacts saved`}
            onPress={() => router.push('/EmergencyContacts')}
            showArrow
          />
          
          <SettingItem
            title="Add Medicine"
            subtitle="Add a new medicine reminder"
            onPress={() => router.push('/AddMedicine')}
            showArrow
          />
          
          <SettingItem
            title="View All Medicines"
            subtitle="Manage your medicines"
            onPress={() => router.push('/MedicineList')}
            showArrow
          />
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <SettingItem
            title="Reset All Data"
            subtitle="Delete all profiles, medicines, and history"
            onPress={handleResetData}
          />
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <SettingItem
            title="App Version"
            subtitle="1.0.0"
          />
          
          <SettingItem
            title="Smart Medicine Reminder BD"
            subtitle="Your family health companion"
          />
        </View>

        {/* Emergency Quick Call */}
        {emergencyContacts.length > 0 && (
          <View style={styles.emergencySection}>
            <Text style={styles.sectionTitle}>Emergency Quick Call</Text>
            <Text style={styles.emergencySubtitle}>
              Tap to call immediately
            </Text>
            
            {emergencyContacts.slice(0, 3).map(contact => (
              <TouchableOpacity
                key={contact.id}
                style={styles.emergencyButton}
                onPress={() => handleEmergencyCall(contact.phone)}
              >
                <Text style={styles.emergencyIcon}>📞</Text>
                <View style={styles.emergencyInfo}>
                  <Text style={styles.emergencyName}>{contact.name}</Text>
                  <Text style={styles.emergencyPhone}>{contact.phone}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.light.text,
  },
  settingSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  arrow: {
    fontSize: 24,
    color: Colors.light.textLight,
    marginLeft: Spacing.sm,
  },
  emergencySection: {
    marginBottom: Spacing.lg,
  },
  emergencySubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.error + '15',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.light.error + '30',
  },
  emergencyIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  emergencyInfo: {
    flex: 1,
  },
  emergencyName: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
  },
  emergencyPhone: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
  },
});