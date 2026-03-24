import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Profile, Medicine, DoseHistory, EmergencyContact, AppSettings, OnboardingState } from '../types';
import { 
  getProfiles, saveProfiles, 
  getMedicines, saveMedicines, 
  getDoseHistory, saveDoseHistory,
  getEmergencyContacts, saveEmergencyContacts,
  getSettings, saveSettings,
  getOnboarding, saveOnboarding,
  clearAllData
} from '../storage/storage';
import { scheduleAllMedicineNotifications, cancelMedicineNotifications, addNotificationReceivedListener, requestNotificationPermissions, addNotificationResponseReceivedListener } from '../services/notifications';
import { speakMedicineReminder } from '../services/voice';
import { DefaultSettings, generateId, getTodayDateString } from '../constants/theme';

interface AppContextType {
  // Profiles
  profiles: Profile[];
  addProfile: (profile: Omit<Profile, 'id' | 'createdAt'>) => Promise<Profile>;
  updateProfile: (id: string, updates: Partial<Profile>) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  
  // Medicines
  medicines: Medicine[];
  addMedicine: (medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt' | 'notificationIds'>) => Promise<Medicine>;
  updateMedicine: (id: string, updates: Partial<Medicine>) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;
  getMedicinesForProfile: (profileId: string) => Medicine[];
  
  // Dose History
  doseHistory: DoseHistory[];
  addDoseHistory: (history: Omit<DoseHistory, 'id'>) => Promise<void>;
  getTodayDoseHistory: () => DoseHistory[];
  getDoseHistoryForMedicine: (medicineId: string) => DoseHistory[];
  
  // Emergency Contacts
  emergencyContacts: EmergencyContact[];
  addEmergencyContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  updateEmergencyContact: (id: string, updates: Partial<EmergencyContact>) => Promise<void>;
  deleteEmergencyContact: (id: string) => Promise<void>;
  
  // Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  
  // Onboarding
  onboardingState: OnboardingState;
  completeOnboarding: () => Promise<void>;
  
  // Selected profile
  selectedProfileId: string | null;
  setSelectedProfileId: (id: string | null) => void;
  
  // Refresh data
  refreshData: () => Promise<void>;
  
  // Clear all data
  resetAllData: () => Promise<void>;
  
  // Loading state
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [doseHistory, setDoseHistory] = useState<DoseHistory[]>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DefaultSettings as AppSettings);
  const [onboardingState, setOnboardingState] = useState<OnboardingState>({ completed: false });
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load all data on mount
  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Load all data from storage
      const [profilesData, medicinesData, historyData, contactsData, settingsData, onboardingData] = await Promise.all([
        getProfiles() as Promise<Profile[] | null>,
        getMedicines() as Promise<Medicine[] | null>,
        getDoseHistory() as Promise<DoseHistory[] | null>,
        getEmergencyContacts() as Promise<EmergencyContact[] | null>,
        getSettings() as Promise<AppSettings | null>,
        getOnboarding() as Promise<OnboardingState | null>,
      ]);
      
      setProfiles(profilesData || []);
      setMedicines(medicinesData || []);
      setDoseHistory(historyData || []);
      setEmergencyContacts(contactsData || []);
      setSettings(settingsData ? { ...DefaultSettings, ...settingsData } : DefaultSettings as AppSettings);
      setOnboardingState(onboardingData || { completed: false });
      
      // Set selected profile from settings
      if (settingsData?.selectedProfileId) {
        setSelectedProfileId(settingsData.selectedProfileId);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Set up notification listener for voice reminders
  useEffect(() => {
    const setupNotifications = async () => {
      await requestNotificationPermissions();
      
      // Listener for when notification is received while app is in foreground
      const receivedSubscription = addNotificationReceivedListener(async (notification) => {
        console.log('📬 Notification received:', notification.request.content.title);
        const data = notification.request.content.data;
        
        if (data?.type === 'medicine_reminder') {
          const medicineId = data.medicineId as string;
          const medicineName = data.medicineName as string;
          const dosage = data.dosage as string;
          
          // Find the medicine to check if voice is enabled for it
          const medicine = medicines.find(m => m.id === medicineId);
          
          // Trigger voice reminder if enabled for this medicine or globally
          if (medicine?.voiceEnabled || settings.voiceDefault) {
            await speakMedicineReminder(medicineName, dosage);
          }
        }
      });

      // Listener for when user taps on a notification
      const responseSubscription = addNotificationResponseReceivedListener(async (response) => {
        console.log('👆 Notification tapped:', response.notification.request.content.title);
        const data = response.notification.request.content.data;
        
        if (data?.medicineId) {
          // Could navigate to medicine details here
          console.log('Tapped medicine ID:', data.medicineId);
        }
      });
      
      return () => {
        receivedSubscription.remove();
        responseSubscription.remove();
      };
    };
    
    setupNotifications();
  }, [settings.voiceDefault, medicines]);

  // Profile functions
  const addProfile = async (profileData: Omit<Profile, 'id' | 'createdAt'>): Promise<Profile> => {
    const newProfile: Profile = {
      ...profileData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updatedProfiles = [...profiles, newProfile];
    await saveProfiles(updatedProfiles);
    setProfiles(updatedProfiles);
    return newProfile;
  };

  const updateProfile = async (id: string, updates: Partial<Profile>): Promise<void> => {
    const updatedProfiles = profiles.map(p => 
      p.id === id ? { ...p, ...updates } : p
    );
    await saveProfiles(updatedProfiles);
    setProfiles(updatedProfiles);
  };

  const deleteProfile = async (id: string): Promise<void> => {
    // Delete all medicines for this profile
    const profileMedicines = medicines.filter(m => m.profileId === id);
    for (const med of profileMedicines) {
      await cancelMedicineNotifications(med.notificationIds);
    }
    
    const updatedProfiles = profiles.filter(p => p.id !== id);
    const updatedMedicines = medicines.filter(m => m.profileId !== id);
    const updatedHistory = doseHistory.filter(h => h.profileId !== id);
    const updatedContacts = emergencyContacts.filter(c => c.profileId !== id);
    
    await Promise.all([
      saveProfiles(updatedProfiles),
      saveMedicines(updatedMedicines),
      saveDoseHistory(updatedHistory),
      saveEmergencyContacts(updatedContacts),
    ]);
    
    setProfiles(updatedProfiles);
    setMedicines(updatedMedicines);
    setDoseHistory(updatedHistory);
    setEmergencyContacts(updatedContacts);
    
    if (selectedProfileId === id) {
      setSelectedProfileId(null);
    }
  };

  // Medicine functions
  const addMedicine = async (medicineData: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt' | 'notificationIds'>): Promise<Medicine> => {
    const newMedicine: Medicine = {
      ...medicineData,
      id: generateId(),
      notificationIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    // Schedule notifications
    if (medicineData.active) {
      const notificationIds = await scheduleAllMedicineNotifications(newMedicine);
      newMedicine.notificationIds = notificationIds;
    }
    
    const updatedMedicines = [...medicines, newMedicine];
    await saveMedicines(updatedMedicines);
    setMedicines(updatedMedicines);
    return newMedicine;
  };

  const updateMedicine = async (id: string, updates: Partial<Medicine>): Promise<void> => {
    const medicine = medicines.find(m => m.id === id);
    if (!medicine) return;
    
    // Cancel old notifications if active status changes or times change
    if (medicine.notificationIds.length > 0) {
      await cancelMedicineNotifications(medicine.notificationIds);
    }
    
    const updatedMedicine = { 
      ...medicine, 
      ...updates, 
      updatedAt: new Date().toISOString(),
      notificationIds: [] as string[],
    };
    
    // Schedule new notifications if active
    if (updatedMedicine.active) {
      const notificationIds = await scheduleAllMedicineNotifications(updatedMedicine);
      updatedMedicine.notificationIds = notificationIds;
    }
    
    const updatedMedicines = medicines.map(m => 
      m.id === id ? updatedMedicine : m
    );
    await saveMedicines(updatedMedicines);
    setMedicines(updatedMedicines);
  };

  const deleteMedicine = async (id: string): Promise<void> => {
    const medicine = medicines.find(m => m.id === id);
    if (medicine && medicine.notificationIds.length > 0) {
      await cancelMedicineNotifications(medicine.notificationIds);
    }
    
    const updatedMedicines = medicines.filter(m => m.id !== id);
    const updatedHistory = doseHistory.filter(h => h.medicineId !== id);
    
    await Promise.all([
      saveMedicines(updatedMedicines),
      saveDoseHistory(updatedHistory),
    ]);
    
    setMedicines(updatedMedicines);
    setDoseHistory(updatedHistory);
  };

  const getMedicinesForProfile = useCallback((profileId: string): Medicine[] => {
    return medicines.filter(m => m.profileId === profileId && m.active);
  }, [medicines]);

  // Dose History functions
  const addDoseHistory = async (historyData: Omit<DoseHistory, 'id'>): Promise<void> => {
    const newHistory: DoseHistory = {
      ...historyData,
      id: generateId(),
    };
    const updatedHistory = [...doseHistory, newHistory];
    await saveDoseHistory(updatedHistory);
    setDoseHistory(updatedHistory);
  };

  const getTodayDoseHistory = useCallback((): DoseHistory[] => {
    const today = getTodayDateString();
    return doseHistory.filter(h => h.date === today);
  }, [doseHistory]);

  const getDoseHistoryForMedicine = useCallback((medicineId: string): DoseHistory[] => {
    return doseHistory.filter(h => h.medicineId === medicineId);
  }, [doseHistory]);

  // Emergency Contact functions
  const addEmergencyContact = async (contactData: Omit<EmergencyContact, 'id'>): Promise<void> => {
    const newContact: EmergencyContact = {
      ...contactData,
      id: generateId(),
    };
    const updatedContacts = [...emergencyContacts, newContact];
    await saveEmergencyContacts(updatedContacts);
    setEmergencyContacts(updatedContacts);
  };

  const updateEmergencyContact = async (id: string, updates: Partial<EmergencyContact>): Promise<void> => {
    const updatedContacts = emergencyContacts.map(c => 
      c.id === id ? { ...c, ...updates } : c
    );
    await saveEmergencyContacts(updatedContacts);
    setEmergencyContacts(updatedContacts);
  };

  const deleteEmergencyContact = async (id: string): Promise<void> => {
    const updatedContacts = emergencyContacts.filter(c => c.id !== id);
    await saveEmergencyContacts(updatedContacts);
    setEmergencyContacts(updatedContacts);
  };

  // Settings functions
  const updateSettings = async (updates: Partial<AppSettings>): Promise<void> => {
    const updatedSettings = { ...settings, ...updates };
    await saveSettings(updatedSettings);
    setSettings(updatedSettings);
    
    if (updates.selectedProfileId !== undefined) {
      setSelectedProfileId(updates.selectedProfileId);
    }
  };

  // Onboarding functions
  const completeOnboarding = async (): Promise<void> => {
    const newState = { completed: true };
    await saveOnboarding(newState);
    setOnboardingState(newState);
  };

  // Reset all data
  const resetAllData = async (): Promise<void> => {
    await cancelMedicineNotifications(
      medicines.flatMap(m => m.notificationIds)
    );
    await clearAllData();
    setProfiles([]);
    setMedicines([]);
    setDoseHistory([]);
    setEmergencyContacts([]);
    setSettings(DefaultSettings as AppSettings);
    setOnboardingState({ completed: false });
    setSelectedProfileId(null);
  };

  const value: AppContextType = {
    profiles,
    addProfile,
    updateProfile,
    deleteProfile,
    medicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    getMedicinesForProfile,
    doseHistory,
    addDoseHistory,
    getTodayDoseHistory,
    getDoseHistoryForMedicine,
    emergencyContacts,
    addEmergencyContact,
    updateEmergencyContact,
    deleteEmergencyContact,
    settings,
    updateSettings,
    onboardingState,
    completeOnboarding,
    selectedProfileId,
    setSelectedProfileId: (id: string | null) => {
      setSelectedProfileId(id);
      updateSettings({ selectedProfileId: id });
    },
    refreshData,
    resetAllData,
    isLoading,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};