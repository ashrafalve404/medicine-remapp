import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../types';

// Generic get function
export const getStorageItem = async <T>(key: string): Promise<T | null> => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Error getting ${key}:`, error);
    return null;
  }
};

// Generic set function
export const setStorageItem = async <T>(key: string, value: T): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error setting ${key}:`, error);
    return false;
  }
};

// Remove item
export const removeStorageItem = async (key: string): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
    return false;
  }
};

// Clear all app data
export const clearAllData = async (): Promise<boolean> => {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (error) {
    console.error('Error clearing all data:', error);
    return false;
  }
};

// Profile storage functions
export const getProfiles = () => getStorageItem(STORAGE_KEYS.PROFILES);
export const saveProfiles = (profiles: any[]) => setStorageItem(STORAGE_KEYS.PROFILES, profiles);

// Medicine storage functions
export const getMedicines = () => getStorageItem(STORAGE_KEYS.MEDICINES);
export const saveMedicines = (medicines: any[]) => setStorageItem(STORAGE_KEYS.MEDICINES, medicines);

// Dose history storage functions
export const getDoseHistory = () => getStorageItem(STORAGE_KEYS.DOSE_HISTORY);
export const saveDoseHistory = (history: any[]) => setStorageItem(STORAGE_KEYS.DOSE_HISTORY, history);

// Emergency contacts storage functions
export const getEmergencyContacts = () => getStorageItem(STORAGE_KEYS.EMERGENCY_CONTACTS);
export const saveEmergencyContacts = (contacts: any[]) => setStorageItem(STORAGE_KEYS.EMERGENCY_CONTACTS, contacts);

// Settings storage functions
export const getSettings = () => getStorageItem(STORAGE_KEYS.SETTINGS);
export const saveSettings = (settings: any) => setStorageItem(STORAGE_KEYS.SETTINGS, settings);

// Onboarding storage functions
export const getOnboarding = () => getStorageItem(STORAGE_KEYS.ONBOARDING);
export const saveOnboarding = (state: any) => setStorageItem(STORAGE_KEYS.ONBOARDING, state);