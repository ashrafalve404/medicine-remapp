import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes, Spacing } from '../../constants/theme';
import { AppButton } from './AppButton';
import { EmptyStateIcon } from './AppIcon';

interface EmptyStateProps {
  type?: 'medicine' | 'profile' | 'history' | 'alert' | 'default';
  title: string;
  description?: string;
  message?: string;
  actionLabel?: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'default',
  title,
  description,
  message,
  actionLabel,
  actionText,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      <EmptyStateIcon type={type} size={64} color={Colors.light.textLight} />
      <Text style={styles.title}>{title}</Text>
      {(description || message) && (
        <Text style={styles.description}>{description || message}</Text>
      )}
      {(actionLabel || actionText) && onAction && (
        <AppButton
          title={actionLabel || actionText || ''}
          onPress={onAction}
          style={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '600',
    color: Colors.light.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  button: {
    marginTop: Spacing.md,
  },
});