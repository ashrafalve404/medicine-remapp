import { Medicine } from '../types';

// Try to get expo-notifications, handle case where it's not available
let Notifications: any = null;
try {
  // Try the new way first
  Notifications = require('expo-notifications');
} catch (e1) {
  try {
    // Try the old way with default
    Notifications = require('expo-notifications').default;
  } catch (e2) {
    console.log('expo-notifications not available');
  }
}

// Only configure handler if Notifications is available
if (Notifications) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch (e) {
    console.log('Could not set notification handler:', e);
  }
}

/**
 * Request notification permissions
 */
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (!Notifications) {
    console.log('Notifications not available');
    return false;
  }
  
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    
    if (existingStatus === 'granted') {
      console.log('Notification permissions: GRANTED');
      return true;
    }
    
    const { status } = await Notifications.requestPermissionsAsync();
    const granted = status === 'granted';
    console.log('Notification permissions:', granted ? 'GRANTED' : 'DENIED');
    return granted;
  } catch (error) {
    console.error('Notification permission error:', error);
    return false;
  }
};

/**
 * Schedule a notification for a medicine reminder
 */
export const scheduleMedicineNotification = async (
  medicine: Medicine,
  reminderTime: string,
  index: number
): Promise<string | null> => {
  if (!Notifications) {
    console.log('Notifications not available for scheduling');
    return null;
  }
  
  try {
    const [hours, minutes] = reminderTime.split(':').map(Number);
    
    const trigger = {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hours,
      minute: minutes,
    };
    
    const content = {
      title: '💊 Medicine Reminder',
      body: `Time to take ${medicine.name}`,
      data: {
        medicineId: medicine.id,
        type: 'medicine_reminder',
        medicineName: medicine.name,
        dosage: medicine.dosage,
      },
      sound: 'default',
    };
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content,
      trigger,
    });
    
    console.log(`Scheduled notification for ${medicine.name} at ${reminderTime}:`, notificationId);
    return notificationId;
  } catch (error) {
    console.error('Schedule notification error:', error);
    return null;
  }
};

/**
 * Schedule all notifications for a medicine
 */
export const scheduleAllMedicineNotifications = async (
  medicine: Medicine
): Promise<string[]> => {
  const notificationIds: string[] = [];
  
  if (!medicine.active || !Notifications) {
    return [];
  }
  
  for (let i = 0; i < medicine.reminderTimes.length; i++) {
    const notificationId = await scheduleMedicineNotification(
      medicine,
      medicine.reminderTimes[i],
      i
    );
    if (notificationId) {
      notificationIds.push(notificationId);
    }
  }
  
  return notificationIds;
};

/**
 * Cancel notifications for a specific medicine
 */
export const cancelMedicineNotifications = async (
  notificationIds: string[]
): Promise<void> => {
  if (!Notifications) return;
  
  try {
    for (const id of notificationIds) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
    console.log(`Cancelled ${notificationIds.length} notifications`);
  } catch (error) {
    console.error('Cancel notifications error:', error);
  }
};

/**
 * Cancel all scheduled notifications
 */
export const cancelAllNotifications = async (): Promise<void> => {
  if (!Notifications) return;
  
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('Cancelled all notifications');
  } catch (error) {
    console.error('Cancel all notifications error:', error);
  }
};

/**
 * Get all pending notifications
 */
export const getPendingNotifications = async () => {
  if (!Notifications) return [];
  
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Get pending notifications error:', error);
    return [];
  }
};

/**
 * Add listener for when a notification is received
 */
export const addNotificationReceivedListener = (
  callback: (notification: any) => void
) => {
  if (!Notifications) {
    return { remove: () => {} };
  }
  
  try {
    return Notifications.addNotificationReceivedListener(callback);
  } catch (error) {
    console.error('Add notification received listener error:', error);
    return { remove: () => {} };
  }
};

/**
 * Add listener for when user taps on a notification
 */
export const addNotificationResponseReceivedListener = (
  callback: (response: any) => void
) => {
  if (!Notifications) {
    return { remove: () => {} };
  }
  
  try {
    return Notifications.addNotificationResponseReceivedListener(callback);
  } catch (error) {
    console.error('Add notification response listener error:', error);
    return { remove: () => {} };
  }
};

/**
 * Show an immediate notification
 */
export const showImmediateNotification = async (
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<string | null> => {
  if (!Notifications) return null;
  
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: 'default' },
      trigger: null,
    });
    return notificationId;
  } catch (error) {
    console.error('Show notification error:', error);
    return null;
  }
};

/**
 * Show a notification after a delay (for testing)
 */
export const showDelayedNotification = async (
  title: string,
  body: string,
  delaySeconds: number = 5,
  data?: Record<string, unknown>
): Promise<string | null> => {
  if (!Notifications) {
    console.log('Notifications not available - cannot show delayed notification');
    return null;
  }
  
  try {
    const trigger = {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: delaySeconds,
    };
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: 'default' },
      trigger,
    });
    
    console.log(`Scheduled notification after ${delaySeconds}s:`, notificationId);
    return notificationId;
  } catch (error) {
    console.error('Show delayed notification error:', error);
    return null;
  }
};

/**
 * Get initial notification (when app is opened from notification)
 */
export const getInitialNotification = async () => {
  if (!Notifications) return null;
  
  try {
    return await Notifications.getLastNotificationResponseAsync();
  } catch (error) {
    console.error('Get initial notification error:', error);
    return null;
  }
};

/**
 * Check if notifications are available
 */
export const isNotificationsAvailable = (): boolean => {
  return Notifications !== null;
};