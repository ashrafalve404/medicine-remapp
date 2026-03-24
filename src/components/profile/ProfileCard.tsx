import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Profile } from '../../types';
import { Colors, BorderRadius, FontSizes, Spacing } from '../../constants/theme';

interface ProfileCardProps {
  profile: Profile;
  medicineCount?: number;
  onPress?: () => void;
  selected?: boolean;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  medicineCount = 0,
  onPress,
  selected = false,
}) => {
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name: string): string => {
    const colors = [
      '#4CAF50', '#2196F3', '#FF9800', '#9C27B0', 
      '#E91E63', '#00BCD4', '#795548', '#607D8B'
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        selected && styles.selected
      ]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.avatar, { backgroundColor: getAvatarColor(profile.name) }]}>
        <Text style={styles.avatarText}>{getInitials(profile.name)}</Text>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.relation}>{profile.relation}</Text>
        {medicineCount > 0 && (
          <Text style={styles.medicineCount}>{medicineCount} medicine{medicineCount !== 1 ? 's' : ''}</Text>
        )}
      </View>
      
      {selected && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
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
    marginVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  selected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primary + '10',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: FontSizes.xl,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.light.text,
  },
  relation: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  medicineCount: {
    fontSize: FontSizes.sm,
    color: Colors.light.primary,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});