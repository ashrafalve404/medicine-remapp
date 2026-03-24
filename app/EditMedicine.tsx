import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { AppButton, AppInput } from '../src/components/common';
import { Colors, BorderRadius, FontSizes, Spacing, MedicineTypeLabels, MealTimingLabels } from '../src/constants/theme';
import { MedicineType, MealTiming } from '../src/types';

const medicineTypes: MedicineType[] = ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'other'];
const mealTimings: MealTiming[] = ['before_food', 'after_food', 'anytime'];

export default function EditMedicine() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const medicineId = params.id as string;
  
  const { medicines, updateMedicine } = useApp();
  const medicine = medicines.find(m => m.id === medicineId);

  const [name, setName] = useState('');
  const [type, setType] = useState<MedicineType>('tablet');
  const [dosage, setDosage] = useState('');
  const [instructions, setInstructions] = useState('');
  const [mealTiming, setMealTiming] = useState<MealTiming>('anytime');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reminderTimes, setReminderTimes] = useState<string[]>([]);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (medicine) {
      setName(medicine.name);
      setType(medicine.type);
      setDosage(medicine.dosage);
      setInstructions(medicine.instructions || '');
      setMealTiming(medicine.mealTiming);
      setStartDate(medicine.startDate);
      setEndDate(medicine.endDate || '');
      setReminderTimes(medicine.reminderTimes);
      setVoiceEnabled(medicine.voiceEnabled);
    }
  }, [medicine]);

  const addReminderTime = () => {
    setReminderTimes([...reminderTimes, '12:00']);
  };

  const updateReminderTime = (index: number, time: string) => {
    const newTimes = [...reminderTimes];
    newTimes[index] = time;
    setReminderTimes(newTimes);
  };

  const removeReminderTime = (index: number) => {
    if (reminderTimes.length > 1) {
      setReminderTimes(reminderTimes.filter((_, i) => i !== index));
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter medicine name');
      return;
    }

    if (!dosage.trim()) {
      Alert.alert('Error', 'Please enter dosage');
      return;
    }

    if (reminderTimes.length === 0) {
      Alert.alert('Error', 'Please add at least one reminder time');
      return;
    }

    setIsLoading(true);
    try {
      await updateMedicine(medicineId, {
        name: name.trim(),
        type,
        dosage: dosage.trim(),
        instructions: instructions.trim() || undefined,
        mealTiming,
        reminderTimes: reminderTimes.filter(t => t),
        startDate,
        endDate: endDate || undefined,
        voiceEnabled,
      });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to update medicine');
    } finally {
      setIsLoading(false);
    }
  };

  if (!medicine) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Medicine not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <AppInput
            label="Medicine Name"
            placeholder="Enter medicine name"
            value={name}
            onChangeText={setName}
          />

          <View style={styles.field}>
            <Text style={styles.label}>Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.optionsRow}>
                {medicineTypes.map(mt => (
                  <TouchableOpacity
                    key={mt}
                    style={[
                      styles.optionChip,
                      type === mt && styles.optionChipSelected,
                    ]}
                    onPress={() => setType(mt)}
                  >
                    <Text style={[
                      styles.optionText,
                      type === mt && styles.optionTextSelected,
                    ]}>
                      {MedicineTypeLabels[mt]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <AppInput
            label="Dosage"
            placeholder="e.g., 1 tablet, 5ml"
            value={dosage}
            onChangeText={setDosage}
          />

          <View style={styles.field}>
            <Text style={styles.label}>When to take?</Text>
            <View style={styles.optionsRow}>
              {mealTimings.map(mt => (
                <TouchableOpacity
                  key={mt}
                  style={[
                    styles.optionChip,
                    mealTiming === mt && styles.optionChipSelected,
                  ]}
                  onPress={() => setMealTiming(mt)}
                >
                  <Text style={[
                    styles.optionText,
                    mealTiming === mt && styles.optionTextSelected,
                  ]}>
                    {MealTimingLabels[mt]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <AppInput
            label="Instructions (optional)"
            placeholder="e.g., Take after meal"
            value={instructions}
            onChangeText={setInstructions}
            multiline
          />

          <View style={styles.field}>
            <Text style={styles.label}>Reminder Times</Text>
            {reminderTimes.map((time, index) => (
              <View key={index} style={styles.timeRow}>
                <AppInput
                  placeholder="HH:MM (24h format)"
                  value={time}
                  onChangeText={(t) => updateReminderTime(index, t)}
                  style={styles.timeInput}
                />
                {reminderTimes.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeTimeButton}
                    onPress={() => removeReminderTime(index)}
                  >
                    <Text style={styles.removeTimeText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <AppButton
              title="+ Add Time"
              variant="outline"
              onPress={addReminderTime}
              style={styles.addTimeButton}
            />
          </View>

          <AppInput
            label="Start Date"
            placeholder="YYYY-MM-DD"
            value={startDate}
            onChangeText={setStartDate}
          />

          <AppInput
            label="End Date (optional)"
            placeholder="YYYY-MM-DD"
            value={endDate}
            onChangeText={setEndDate}
          />

          <View style={styles.switchRow}>
            <View style={styles.switchContent}>
              <Text style={styles.switchLabel}>Voice Reminder</Text>
              <Text style={styles.switchSubtitle}>Speak medicine name when reminding</Text>
            </View>
            <Switch
              value={voiceEnabled}
              onValueChange={setVoiceEnabled}
              trackColor={{ false: Colors.light.border, true: Colors.light.primary + '60' }}
              thumbColor={voiceEnabled ? Colors.light.primary : Colors.light.textLight}
            />
          </View>

          <View style={styles.buttonContainer}>
            <AppButton
              title="Save Changes"
              onPress={handleSave}
              loading={isLoading}
            />
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={() => router.back()}
              style={styles.cancelButton}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  errorText: {
    fontSize: FontSizes.lg,
    color: Colors.light.error,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  form: {
    padding: Spacing.lg,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: Spacing.sm,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  optionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  optionChipSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  optionText: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  timeInput: {
    flex: 1,
  },
  removeTimeButton: {
    padding: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  removeTimeText: {
    fontSize: 20,
    color: Colors.light.error,
  },
  addTimeButton: {
    marginTop: Spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  switchContent: {
    flex: 1,
  },
  switchLabel: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
  },
  switchSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  buttonContainer: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  cancelButton: {
    marginTop: Spacing.sm,
  },
});