import { Profile, Medicine, DoseHistory, EmergencyContact } from '../types';
import { generateId } from '../constants/theme';

export const createDemoData = () => {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // Demo profile
  const demoProfile: Profile = {
    id: generateId(),
    name: 'Mother',
    relation: 'Mother',
    age: 58,
    bloodGroup: 'B+',
    notes: 'Diabetic - check sugar levels',
    createdAt: new Date().toISOString(),
  };

  // Demo medicines
  const medicine1: Medicine = {
    id: generateId(),
    profileId: demoProfile.id,
    name: 'Metformin',
    type: 'tablet',
    dosage: '500mg',
    instructions: 'Take after breakfast and dinner',
    mealTiming: 'after_food',
    frequencyType: 'daily',
    reminderTimes: ['08:00', '20:00'],
    startDate: today,
    endDate: '',
    voiceEnabled: false,
    active: true,
    notificationIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const medicine2: Medicine = {
    id: generateId(),
    profileId: demoProfile.id,
    name: 'Napa',
    type: 'tablet',
    dosage: '1 tablet',
    instructions: 'Take when needed for pain or fever',
    mealTiming: 'anytime',
    frequencyType: 'daily',
    reminderTimes: ['14:00'],
    startDate: today,
    endDate: '',
    voiceEnabled: false,
    active: true,
    notificationIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Demo dose history
  const demoHistory: DoseHistory[] = [
    {
      id: generateId(),
      medicineId: medicine1.id,
      profileId: demoProfile.id,
      scheduledTime: `${today} 08:00`,
      actionTime: new Date().toISOString(),
      status: 'taken',
      date: today,
    },
    {
      id: generateId(),
      medicineId: medicine2.id,
      profileId: demoProfile.id,
      scheduledTime: `${today} 14:00`,
      actionTime: new Date().toISOString(),
      status: 'taken',
      date: today,
    },
    {
      id: generateId(),
      medicineId: medicine1.id,
      profileId: demoProfile.id,
      scheduledTime: `${yesterday} 20:00`,
      actionTime: new Date().toISOString(),
      status: 'taken',
      date: yesterday,
    },
  ];

  // Demo emergency contacts
  const demoContacts: EmergencyContact[] = [
    {
      id: generateId(),
      name: 'Dr. Rahman',
      relation: 'Doctor',
      phone: '01712345678',
    },
    {
      id: generateId(),
      name: 'Father',
      relation: 'Family',
      phone: '01712345679',
    },
  ];

  return {
    profiles: [demoProfile],
    medicines: [medicine1, medicine2],
    doseHistory: demoHistory,
    emergencyContacts: demoContacts,
  };
};