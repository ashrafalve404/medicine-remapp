// Profile entity
export interface Profile {
  id: string;
  name: string;
  relation: string;
  age?: number;
  bloodGroup?: string;
  notes?: string;
  createdAt: string;
}

// Medicine type options
export type MedicineType = 'tablet' | 'capsule' | 'syrup' | 'injection' | 'drops' | 'other';

// Frequency type options
export type FrequencyType = 'daily' | 'specific_days' | 'every_x_hours';
export type FrequencyTypeString = 'daily' | 'specificDays' | 'everyXHours';

// Meal timing options
export type MealTiming = 'before_food' | 'after_food' | 'anytime';

// Medicine entity
export interface Medicine {
  id: string;
  profileId: string;
  name: string;
  type: MedicineType;
  dosage: string;
  instructions?: string;
  mealTiming: MealTiming;
  frequencyType: FrequencyType;
  specificDays?: string[]; // sunday, monday, etc.
  everyXHours?: number;
  reminderTimes: string[]; // HH:MM format
  startDate: string;
  endDate?: string;
  voiceEnabled: boolean;
  active: boolean;
  notificationIds: string[];
  createdAt: string;
  updatedAt: string;
}

// Dose status
export type DoseStatus = 'taken' | 'missed' | 'skipped' | 'pending';

// Dose history entity
export interface DoseHistory {
  id: string;
  medicineId: string;
  profileId: string;
  scheduledTime: string;
  actionTime?: string;
  status: DoseStatus;
  note?: string;
  date: string; // YYYY-MM-DD
}

// Emergency contact entity
export interface EmergencyContact {
  id: string;
  profileId?: string;
  name: string;
  relation: string;
  phone: string;
}

// App settings
export interface AppSettings {
  notificationsEnabled: boolean;
  voiceDefault: boolean;
  darkMode: boolean;
  selectedProfileId: string | null;
}

// Onboarding state
export interface OnboardingState {
  completed: boolean;
}

// All storage keys
export const STORAGE_KEYS = {
  PROFILES: 'medicinerem_profiles',
  MEDICINES: 'medicinerem_medicines',
  DOSE_HISTORY: 'medicinerem_dose_history',
  EMERGENCY_CONTACTS: 'medicinerem_emergency_contacts',
  SETTINGS: 'medicinerem_settings',
  ONBOARDING: 'medicinerem_onboarding',
} as const;