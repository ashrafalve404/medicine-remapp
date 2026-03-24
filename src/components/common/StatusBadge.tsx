import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DoseStatus } from '../../types';
import { Colors, BorderRadius, FontSizes, Spacing } from '../../constants/theme';
import { StatusIcon } from './AppIcon';

interface StatusBadgeProps {
  status: DoseStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'taken':
        return { color: Colors.light.taken, label: 'Taken' };
      case 'missed':
        return { color: Colors.light.missed, label: 'Missed' };
      case 'skipped':
        return { color: Colors.light.skipped, label: 'Skipped' };
      case 'pending':
        return { color: Colors.light.pending, label: 'Pending' };
      default:
        return { color: Colors.light.pending, label: 'Unknown' };
    }
  };

  const config = getStatusConfig();

  return (
    <View style={[styles.badge, { backgroundColor: config.color + '20' }]}>
      <StatusIcon status={status} size={14} />
      <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  label: {
    fontSize: FontSizes.xs,
    fontWeight: '600',
  },
});