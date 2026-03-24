// Medical-themed color palette
export const Colors = {
  light: {
    primary: '#4A90D9',
    primaryDark: '#3A7BC8',
    secondary: '#6FCF97',
    background: '#F8FAFC',
    card: '#FFFFFF',
    text: '#1A1A2E',
    textSecondary: '#64748B',
    textLight: '#94A3B8',
    border: '#E2E8F0',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    taken: '#10B981',
    missed: '#EF4444',
    skipped: '#F59E0B',
    pending: '#64748B',
    accent: '#8B5CF6',
    tabIconDefault: '#94A3B8',
    tabIconSelected: '#4A90D9',
  },
  dark: {
    primary: '#60A5FA',
    primaryDark: '#4A90D9',
    secondary: '#34D399',
    background: '#0F172A',
    card: '#1E293B',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textLight: '#64748B',
    border: '#334155',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',
    taken: '#34D399',
    missed: '#F87171',
    skipped: '#FBBF24',
    pending: '#94A3B8',
    accent: '#A78BFA',
    tabIconDefault: '#64748B',
    tabIconSelected: '#60A5FA',
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Font sizes - larger for elderly users
export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  title: 28,
};

// Border radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Medicine type labels
export const MedicineTypeLabels: Record<string, string> = {
  tablet: 'Tablet',
  capsule: 'Capsule',
  syrup: 'Syrup',
  injection: 'Injection',
  drops: 'Drops',
  other: 'Other',
};

// Frequency type labels
export const FrequencyTypeLabels: Record<string, string> = {
  daily: 'Daily',
  specific_days: 'Specific Days',
  every_x_hours: 'Every X Hours',
};

// Meal timing labels
export const MealTimingLabels: Record<string, string> = {
  before_food: 'Before Food',
  after_food: 'After Food',
  anytime: 'Anytime',
};

// Relation options for profiles
export const RelationOptions = [
  'Self',
  'Mother',
  'Father',
  'Wife',
  'Husband',
  'Son',
  'Daughter',
  'Brother',
  'Sister',
  'Grandmother',
  'Grandfather',
  'Other',
];

// Days of week
export const DaysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Default settings
export const DefaultSettings = {
  notificationsEnabled: true,
  voiceDefault: false,
  darkMode: false,
  selectedProfileId: null,
};

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Format time from HH:MM to 12-hour format
export const formatTime12Hour = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

// Format date for display
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// Get today's date string
export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Get current time string
export const getCurrentTimeString = (): string => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
};

// Check if time has passed
export const isTimePassed = (time: string): boolean => {
  const now = new Date();
  const [hours, minutes] = time.split(':').map(Number);
  const timeDate = new Date();
  timeDate.setHours(hours, minutes, 0, 0);
  return timeDate < now;
};

// Get greeting based on time of day
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};