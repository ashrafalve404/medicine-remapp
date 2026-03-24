import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Medicine } from '../../types';
import { Colors, BorderRadius, FontSizes, Spacing, MedicineTypeLabels, formatTime12Hour } from '../../constants/theme';
import { AppIcon } from '../common';

interface MedicineCardProps {
  medicine: Medicine;
  profileName?: string;
  onPress?: () => void;
  showNextReminder?: boolean;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({
  medicine,
  profileName,
  onPress,
  showNextReminder = true,
}) => {
  const getNextReminderTime = (): string | null => {
    if (!medicine.active || medicine.reminderTimes.length === 0) return null;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    for (const time of medicine.reminderTimes) {
      const [hours, minutes] = time.split(':').map(Number);
      const timeInMinutes = hours * 60 + minutes;
      
      if (timeInMinutes > currentTime) {
        return formatTime12Hour(time);
      }
    }
    
    return formatTime12Hour(medicine.reminderTimes[0]);
  };

  const nextReminder = showNextReminder ? getNextReminderTime() : null;

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>💊</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>{medicine.name}</Text>
          {!medicine.active && (
            <View style={styles.inactiveBadge}>
              <Text style={styles.inactiveText}>Inactive</Text>
            </View>
          )}
        </View>
        
        <Text style={styles.dosage}>{medicine.dosage} • {MedicineTypeLabels[medicine.type]}</Text>
        
        <View style={styles.footer}>
          {profileName && (
            <Text style={styles.profile}>{profileName}</Text>
          )}
          {nextReminder && (
            <Text style={styles.reminder}>Next: {nextReminder}</Text>
          )}
        </View>
      </View>
      
      <View style={styles.arrow}>
        <AppIcon name="chevron-forward" size={20} color={Colors.light.textLight} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  icon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  name: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.light.text,
    flex: 1,
  },
  inactiveBadge: {
    backgroundColor: Colors.light.textLight + '30',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  inactiveText: {
    fontSize: FontSizes.xs,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  dosage: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    gap: Spacing.md,
  },
  profile: {
    fontSize: FontSizes.sm,
    color: Colors.light.primary,
    fontWeight: '500',
  },
  reminder: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
  },
  arrow: {
    marginLeft: Spacing.sm,
  },
  arrowText: {
    fontSize: 24,
    color: Colors.light.textLight,
  },
});