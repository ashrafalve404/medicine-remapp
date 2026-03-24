import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { Colors, BorderRadius, FontSizes, Spacing } from '../../constants/theme';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string | React.ReactNode;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}) => {
  const getButtonStyle = (): ViewStyle[] => {
    const styles: ViewStyle[] = [buttonStyles.base];
    
    switch (variant) {
      case 'primary':
        styles.push(buttonStyles.primary);
        break;
      case 'secondary':
        styles.push(buttonStyles.secondary);
        break;
      case 'outline':
        styles.push(buttonStyles.outline);
        break;
      case 'danger':
        styles.push(buttonStyles.danger);
        break;
    }
    
    switch (size) {
      case 'small':
        styles.push(buttonStyles.small);
        break;
      case 'large':
        styles.push(buttonStyles.large);
        break;
    }
    
    if (disabled || loading) {
      styles.push(buttonStyles.disabled);
    }
    
    return styles;
  };

  const getTextStyle = (): TextStyle[] => {
    const styles: TextStyle[] = [buttonStyles.text];
    
    switch (variant) {
      case 'primary':
      case 'danger':
        styles.push(buttonStyles.textLight);
        break;
      case 'secondary':
        styles.push(buttonStyles.textDark);
        break;
      case 'outline':
        styles.push(buttonStyles.textPrimary);
        break;
    }
    
    switch (size) {
      case 'small':
        styles.push(buttonStyles.textSmall);
        break;
      case 'large':
        styles.push(buttonStyles.textLarge);
        break;
    }
    
    return styles;
  };

  return (
    <TouchableOpacity
      style={[...getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? Colors.light.primary : '#fff'} />
      ) : (
        <>
          {icon && (typeof icon === 'string' ? <Text style={buttonStyles.iconText}>{icon}</Text> : icon)}
          <Text style={[...getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const buttonStyles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  primary: {
    backgroundColor: Colors.light.primary,
  },
  secondary: {
    backgroundColor: Colors.light.secondary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  danger: {
    backgroundColor: Colors.light.error,
  },
  small: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  large: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  textLight: {
    color: '#FFFFFF',
  },
  textDark: {
    color: Colors.light.text,
  },
  textPrimary: {
    color: Colors.light.primary,
  },
  textSmall: {
    fontSize: FontSizes.sm,
  },
  textLarge: {
    fontSize: FontSizes.lg,
  },
  iconText: {
    fontSize: 20,
    fontWeight: '600',
  },
});