import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, FontSizes, Spacing } from '../../constants/theme';

interface ProfileChipProps {
  name: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
}

const chipColors = [
  '#4A90D9', '#6FCF97', '#F59E0B', '#8B5CF6', 
  '#EC4899', '#06B6D4', '#F97316', '#84CC16'
];

export const ProfileChip: React.FC<ProfileChipProps> = ({
  name,
  selected = false,
  onPress,
  color,
}) => {
  const chipColor = color || chipColors[name.charCodeAt(0) % chipColors.length];

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        selected && styles.chipSelected,
        selected && { borderColor: chipColor, backgroundColor: chipColor + '20' },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.avatar, { backgroundColor: chipColor }]}>
        <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={[styles.name, selected && styles.nameSelected]}>{name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
    gap: Spacing.sm,
  },
  chipSelected: {
    borderWidth: 2,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontWeight: '700',
  },
  name: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.light.text,
  },
  nameSelected: {
    fontWeight: '600',
  },
});