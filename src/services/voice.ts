import * as Speech from 'expo-speech';

/**
 * Voice reminder service using expo-speech
 * Provides Text-to-Speech functionality for medicine reminders
 */

export interface VoiceOptions {
  language?: string;
  pitch?: number;
  rate?: number;
}

/**
 * Speak the given text
 * @param text - Text to speak
 * @param options - Voice options
 */
export const speak = async (text: string, options?: VoiceOptions): Promise<void> => {
  try {
    // Stop any currently speaking text first
    await stop();
    
    await Speech.speak(text, {
      language: options?.language || 'en-US',
      pitch: options?.pitch || 1.0,
      rate: options?.rate || 0.9,
    });
  } catch (error) {
    console.error('Speech error:', error);
  }
};

/**
 * Speak medicine reminder message
 * @param medicineName - Name of the medicine
 * @param dosage - Dosage information
 */
export const speakMedicineReminder = async (
  medicineName: string, 
  dosage?: string
): Promise<void> => {
  const message = dosage 
    ? `Time to take your medicine. Please take ${medicineName}, ${dosage}`
    : `Time to take your medicine. Please take ${medicineName}`;
  
  await speak(message);
};

/**
 * Speak a simple reminder
 * @param message - Custom message to speak
 */
export const speakReminder = async (message: string): Promise<void> => {
  await speak(message);
};

/**
 * Stop any currently speaking audio
 */
export const stop = async (): Promise<void> => {
  try {
    await Speech.stop();
  } catch (error) {
    console.error('Stop speech error:', error);
  }
};

/**
 * Check if speech is currently playing
 */
export const isSpeaking = async (): Promise<boolean> => {
  try {
    return await Speech.isSpeakingAsync();
  } catch (error) {
    return false;
  }
};