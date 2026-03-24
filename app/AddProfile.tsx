import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { AppButton, AppInput } from '../src/components/common';
import { Colors, BorderRadius, FontSizes, Spacing, RelationOptions } from '../src/constants/theme';

export default function AddProfile() {
  const router = useRouter();
  const { addProfile } = useApp();

  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }

    if (!relation) {
      Alert.alert('Error', 'Please select a relationship');
      return;
    }

    setIsLoading(true);
    try {
      await addProfile({
        name: name.trim(),
        relation,
        age: age ? parseInt(age) : undefined,
        bloodGroup: bloodGroup || undefined,
        notes: notes || undefined,
      });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to add profile');
    } finally {
      setIsLoading(false);
    }
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <AppInput
            label="Name"
            placeholder="Enter name"
            value={name}
            onChangeText={setName}
          />

          <View style={styles.field}>
            <Text style={styles.label}>Relationship</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.optionsRow}>
                {RelationOptions.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionChip,
                      relation === option && styles.optionChipSelected,
                    ]}
                    onPress={() => setRelation(option)}
                  >
                    <Text style={[
                      styles.optionText,
                      relation === option && styles.optionTextSelected,
                    ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <AppInput
            label="Age (optional)"
            placeholder="Enter age"
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
          />

          <View style={styles.field}>
            <Text style={styles.label}>Blood Group (optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.optionsRow}>
                {bloodGroups.map(group => (
                  <TouchableOpacity
                    key={group}
                    style={[
                      styles.optionChip,
                      bloodGroup === group && styles.optionChipSelected,
                    ]}
                    onPress={() => setBloodGroup(group)}
                  >
                    <Text style={[
                      styles.optionText,
                      bloodGroup === group && styles.optionTextSelected,
                    ]}>
                      {group}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <AppInput
            label="Notes (optional)"
            placeholder="Any additional notes"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />

          <View style={styles.buttonContainer}>
            <AppButton
              title="Save Profile"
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
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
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
  buttonContainer: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  cancelButton: {
    marginTop: Spacing.sm,
  },
});