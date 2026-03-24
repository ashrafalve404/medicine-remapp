import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { AppButton, StatusBadge, ConfirmationModal } from '../src/components/common';
import { Colors, BorderRadius, FontSizes, Spacing, MedicineTypeLabels, MealTimingLabels, formatTime12Hour, formatDate } from '../src/constants/theme';

export default function MedicineDetails() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const medicineId = params.id as string;
  
  const { medicines, profiles, doseHistory, addDoseHistory, updateMedicine, deleteMedicine } = useApp();
  
  const medicine = medicines.find(m => m.id === medicineId);
  const profile = profiles.find(p => p.id === medicine?.profileId);
  
  const history = useMemo(() => {
    return doseHistory
      .filter(h => h.medicineId === medicineId)
      .sort((a, b) => new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime())
      .slice(0, 10);
  }, [doseHistory, medicineId]);

  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);

  if (!medicine) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Medicine not found</Text>
      </SafeAreaView>
    );
  }

  const handleMarkTaken = async () => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    await addDoseHistory({
      medicineId: medicine.id,
      profileId: medicine.profileId,
      scheduledTime: `${today} ${timeStr}`,
      actionTime: now.toISOString(),
      status: 'taken',
      date: today,
    });
    
    Alert.alert('Success', 'Medicine marked as taken!');
  };

  const handleSkip = async () => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    await addDoseHistory({
      medicineId: medicine.id,
      profileId: medicine.profileId,
      scheduledTime: `${today} ${timeStr}`,
      status: 'skipped',
      date: today,
    });
    
    Alert.alert('Skipped', 'This dose has been skipped.');
  };

  const handleToggleActive = async () => {
    await updateMedicine(medicine.id, { active: !medicine.active });
    Alert.alert('Success', medicine.active ? 'Medicine paused' : 'Medicine activated');
  };

  const handleDelete = async () => {
    await deleteMedicine(medicine.id);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>💊</Text>
          </View>
          <Text style={styles.medicineName}>{medicine.name}</Text>
          <View style={styles.statusRow}>
            <StatusBadge status={medicine.active ? 'pending' : 'skipped'} />
            {profile && (
              <Text style={styles.profileName}>for {profile.name}</Text>
            )}
          </View>
        </View>

        {/* Details Card */}
        <View style={styles.card}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Type</Text>
            <Text style={styles.detailValue}>{MedicineTypeLabels[medicine.type]}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Dosage</Text>
            <Text style={styles.detailValue}>{medicine.dosage}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Timing</Text>
            <Text style={styles.detailValue}>{MealTimingLabels[medicine.mealTiming]}</Text>
          </View>
          {medicine.instructions && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Instructions</Text>
              <Text style={styles.detailValue}>{medicine.instructions}</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Start Date</Text>
            <Text style={styles.detailValue}>{formatDate(medicine.startDate)}</Text>
          </View>
          {medicine.endDate && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>End Date</Text>
              <Text style={styles.detailValue}>{formatDate(medicine.endDate)}</Text>
            </View>
          )}
        </View>

        {/* Reminder Times */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reminder Times</Text>
          <View style={styles.timesContainer}>
            {medicine.reminderTimes.map((time, index) => (
              <View key={index} style={styles.timeChip}>
                <Text style={styles.timeText}>{formatTime12Hour(time)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <AppButton
            title="Mark as Taken"
            onPress={handleMarkTaken}
            style={styles.actionButton}
          />
          <AppButton
            title="Skip This Dose"
            variant="outline"
            onPress={handleSkip}
            style={styles.actionButton}
          />
        </View>

        {/* Recent History */}
        {history.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent History</Text>
            {history.map(entry => (
              <View key={entry.id} style={styles.historyItem}>
                <Text style={styles.historyDate}>{formatDate(entry.date)}</Text>
                <StatusBadge status={entry.status} />
              </View>
            ))}
          </View>
        )}

        {/* Management Buttons */}
        <View style={styles.managementContainer}>
          <TouchableOpacity
            style={styles.managementButton}
            onPress={handleToggleActive}
          >
            <Text style={styles.managementButtonText}>
              {medicine.active ? 'Pause Medicine' : 'Activate Medicine'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.managementButton, styles.deleteButton]}
            onPress={() => setDeleteModalVisible(true)}
          >
            <Text style={[styles.managementButtonText, styles.deleteButtonText]}>
              Delete Medicine
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <ConfirmationModal
        visible={deleteModalVisible}
        title="Delete Medicine"
        message={`Are you sure you want to delete ${medicine.name}? This will also delete all history.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalVisible(false)}
        confirmVariant="danger"
      />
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
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  icon: {
    fontSize: 40,
  },
  medicineName: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: Colors.light.text,
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  profileName: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
  },
  card: {
    backgroundColor: Colors.light.card,
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  detailLabel: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
  },
  detailValue: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
    textAlign: 'right',
    flex: 1,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  timesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  timeChip: {
    backgroundColor: Colors.light.primary + '15',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  timeText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  historyDate: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
  },
  managementContainer: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  managementButton: {
    backgroundColor: Colors.light.card,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  managementButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  deleteButton: {
    borderColor: Colors.light.error + '30',
  },
  deleteButtonText: {
    color: Colors.light.error,
  },
});