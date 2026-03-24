import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius } from '../../constants/theme';

// Icon names from Ionicons
type IonIconName = 
  | 'medical' | 'flask' | 'home' | 'document-text' | 'people' 
  | 'settings' | 'call' | 'checkmark-circle' | 'close-circle' 
  | 'arrow-forward-circle' | 'time' | 'add' | 'remove' 
  | 'flash' | 'alert-circle' | 'chevron-forward' | 'person'
  | 'heart' | 'warning' | 'information-circle' | 'clipboard'
  | 'medkit' | 'fitness' | 'restaurant' | 'moon' | 'sunny';

interface AppIconProps {
  name: IonIconName;
  size?: number;
  color?: string;
  style?: any;
}

const defaultSizes: Record<IonIconName, number> = {
  medical: 28,
  flask: 28,
  home: 24,
  'document-text': 24,
  people: 24,
  settings: 24,
  call: 24,
  'checkmark-circle': 20,
  'close-circle': 20,
  'arrow-forward-circle': 20,
  time: 20,
  add: 24,
  remove: 20,
  flash: 24,
  'alert-circle': 64,
  'chevron-forward': 20,
  person: 24,
  heart: 24,
  warning: 24,
  'information-circle': 24,
  clipboard: 24,
  medkit: 24,
  fitness: 24,
  restaurant: 24,
  moon: 24,
  sunny: 24,
};

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size,
  color = Colors.light.primary,
  style,
}) => {
  const defaultSize = defaultSizes[name] || 24;
  
  return (
    <Ionicons
      name={name}
      size={size || defaultSize}
      color={color}
      style={style}
    />
  );
};

// Specialized icon components for specific use cases
interface MedicineIconProps {
  type?: string;
  size?: number;
  color?: string;
}

export const MedicineIcon: React.FC<MedicineIconProps> = ({ 
  type = 'tablet', 
  size = 28, 
  color = Colors.light.primary 
}) => {
  const iconMap: Record<string, IonIconName> = {
    tablet: 'medical',
    capsule: 'medical',
    syrup: 'flask',
    injection: 'medkit',
    drops: 'fitness',
    other: 'medical',
  };
  
  return (
    <View style={[styles.iconContainer, { width: size + 16, height: size + 16 }]}>
      <Ionicons 
        name={iconMap[type] || 'medical'} 
        size={size} 
        color={color} 
      />
    </View>
  );
};

interface StatusIconProps {
  status: 'taken' | 'missed' | 'skipped' | 'pending';
  size?: number;
}

export const StatusIcon: React.FC<StatusIconProps> = ({ status, size = 16 }) => {
  const config = {
    taken: { name: 'checkmark-circle' as IonIconName, color: Colors.light.taken },
    missed: { name: 'close-circle' as IonIconName, color: Colors.light.missed },
    skipped: { name: 'arrow-forward-circle' as IonIconName, color: Colors.light.skipped },
    pending: { name: 'time' as IonIconName, color: Colors.light.pending },
  };
  
  const { name, color } = config[status];
  
  return <Ionicons name={name} size={size} color={color} />;
};

interface EmptyStateIconProps {
  type?: 'medicine' | 'profile' | 'history' | 'alert' | 'default';
  size?: number;
  color?: string;
}

export const EmptyStateIcon: React.FC<EmptyStateIconProps> = ({ 
  type = 'default',
  size = 64,
  color = Colors.light.textLight,
}) => {
  const iconMap: Record<string, IonIconName> = {
    medicine: 'medical',
    profile: 'people',
    history: 'document-text',
    alert: 'warning',
    default: 'information-circle',
  };
  
  return <Ionicons name={iconMap[type]} size={size} color={color} />;
};

// Tab bar icons
export const TabIcons = {
  HomeScreen: 'home' as IonIconName,
  HistoryScreen: 'document-text' as IonIconName,
  ProfilesScreen: 'people' as IonIconName,
  SettingsScreen: 'settings' as IonIconName,
};

// Quick action icons
export const QuickActionIcons = {
  addMedicine: 'medical' as IonIconName,
  medicineList: 'clipboard' as IonIconName,
  caregiver: 'people' as IonIconName,
  emergency: 'warning' as IonIconName,
};

const styles = StyleSheet.create({
  iconContainer: {
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
});