import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { EmptyState, SectionHeader, StatusBadge, AppIcon } from '../../src/components/common';
import { Colors, BorderRadius, FontSizes, Spacing, formatTime12Hour, getGreeting } from '../../src/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { 
    profiles, 
    medicines, 
    selectedProfileId,
    setSelectedProfileId,
    doseHistory,
  } = useApp();
  
  const [refreshing, setRefreshing] = useState(false);

  const currentProfile = profiles.find(p => p.id === selectedProfileId);
  
  const activeMedicines = medicines.filter(m => m.active);
  
  const todayMedicines = activeMedicines.filter(medicine => {
    const today = new Date().toISOString().split('T')[0];
    
    // Check if start date is valid
    if (medicine.startDate > today) return false;
    
    // Check if end date has passed
    if (medicine.endDate && medicine.endDate < today) return false;
    
    // Check frequency
    if (medicine.frequencyType === 'specific_days') {
      const dayOfWeek = new Date().getDay();
      const daysMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      return medicine.specificDays?.includes(daysMap[dayOfWeek]);
    }
    
    return true;
  });

  // Get today's scheduled doses
  const getTodaysDoses = () => {
    const now = new Date();
    const todayString = now.toISOString().split('T')[0];
    
    const scheduledDoses = [];
    
    for (const medicine of todayMedicines) {
      for (const time of medicine.reminderTimes) {
        const [hours, minutes] = time.split(':').map(Number);
        const timeInMinutes = hours * 60 + minutes;
        
        const historyEntry = doseHistory.find(h => 
          h.medicineId === medicine.id &&
          h.scheduledTime.startsWith(todayString) &&
          h.scheduledTime.includes(time)
        );
        
        scheduledDoses.push({
          medicine,
          time,
          timeInMinutes,
          status: historyEntry?.status,
        });
      }
    }
    
    // Sort by time
    scheduledDoses.sort((a, b) => a.timeInMinutes - b.timeInMinutes);
    
    return scheduledDoses;
  };

  const todaysDoses = getTodaysDoses();
  const takenCount = todaysDoses.filter(d => d.status === 'taken').length;
  const missedCount = todaysDoses.filter(d => d.status === 'missed').length;
  const pendingCount = todaysDoses.filter(d => !d.status).length;
  
  // Find next upcoming dose
  const now = new Date();
  const currentTimeInMinutes = now.getHours() * 60 + now.getMinutes();
  
  const nextDose = todaysDoses.find(d => d.timeInMinutes > currentTimeInMinutes && !d.status);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleProfileChange = (profileId: string) => {
    setSelectedProfileId(profileId || null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.headerTitle}>
            {currentProfile ? currentProfile.name : 'All Family Members'}
          </Text>
        </View>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusTitle}>{"Today's Progress"}</Text>
            <Text style={styles.statusDate}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </Text>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressCircle}>
              <Text style={styles.progressText}>
                {takenCount}/{todaysDoses.length}
              </Text>
              <Text style={styles.progressLabel}>doses</Text>
            </View>
            
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View style={[styles.statDot, { backgroundColor: Colors.light.success }]} />
                <Text style={styles.statValue}>{takenCount}</Text>
                <Text style={styles.statLabel}>Taken</Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.statDot, { backgroundColor: Colors.light.error }]} />
                <Text style={styles.statValue}>{missedCount}</Text>
                <Text style={styles.statLabel}>Missed</Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.statDot, { backgroundColor: Colors.light.warning }]} />
                <Text style={styles.statValue}>{pendingCount}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>
          </View>
          
          {nextDose && (
            <View style={styles.nextDoseContainer}>
              <Text style={styles.nextDoseLabel}>Next medicine:</Text>
              <Text style={styles.nextDoseMedicine}>
                {nextDose.medicine.name} at {formatTime12Hour(nextDose.time)}
              </Text>
            </View>
          )}
        </View>

        {/* Profile Filter */}
        {profiles.length > 0 && (
          <View style={styles.profileFilter}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <TouchableOpacity
                style={[
                  styles.profileChip,
                  !selectedProfileId && styles.profileChipActive,
                ]}
                onPress={() => handleProfileChange('')}
              >
                <Text style={[
                  styles.profileChipText,
                  !selectedProfileId && styles.profileChipTextActive,
                ]}>
                  All
                </Text>
              </TouchableOpacity>
              {profiles.map(profile => (
                <TouchableOpacity
                  key={profile.id}
                  style={[
                    styles.profileChip,
                    selectedProfileId === profile.id && styles.profileChipActive,
                  ]}
                  onPress={() => handleProfileChange(profile.id)}
                >
                  <Text style={[
                    styles.profileChipText,
                    selectedProfileId === profile.id && styles.profileChipTextActive,
                  ]}>
                    {profile.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => router.push('/AddMedicine')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.light.primary + '20' }]}>
              <Text style={styles.quickActionEmoji}>💊</Text>
            </View>
            <Text style={styles.quickActionText}>Add Medicine</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => router.push('/MedicineList')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.light.info + '20' }]}>
              <AppIcon name="clipboard" size={24} color={Colors.light.info} />
            </View>
            <Text style={styles.quickActionText}>View All</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => router.push('/AddProfile')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.light.warning + '20' }]}>
              <AppIcon name="people" size={24} color={Colors.light.warning} />
            </View>
            <Text style={styles.quickActionText}>Caregiver</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => router.push('/EmergencyContacts')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.light.error + '20' }]}>
              <AppIcon name="alert-circle" size={24} color={Colors.light.error} />
            </View>
            <Text style={styles.quickActionText}>Emergency</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Schedule */}
        <View style={styles.scheduleSection}>
          <SectionHeader title="Today's Schedule" />
          
          {todaysDoses.length === 0 ? (
            <EmptyState
              type="medicine"
              title="No medicines today"
              message="Add medicines to see your schedule here"
              actionText="Add Medicine"
              onAction={() => router.push('/AddMedicine')}
            />
          ) : (
            <View style={styles.scheduleList}>
              {todaysDoses.map((dose, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.scheduleItem,
                    dose.status === 'taken' && styles.scheduleItemTaken,
                    dose.status === 'missed' && styles.scheduleItemMissed,
                  ]}
                  onPress={() => router.push(`/MedicineDetails?id=${dose.medicine.id}`)}
                >
                  <View style={styles.scheduleTime}>
                    <Text style={styles.scheduleTimeText}>
                      {formatTime12Hour(dose.time)}
                    </Text>
                  </View>
                  <View style={styles.scheduleInfo}>
                    <Text style={styles.scheduleMedicine}>{dose.medicine.name}</Text>
                    <Text style={styles.scheduleDosage}>{dose.medicine.dosage}</Text>
                  </View>
                  <StatusBadge status={dose.status || 'pending'} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Bottom Padding */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.xs,
  },
  headerTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: Colors.light.text,
  },
  statusCard: {
    backgroundColor: Colors.light.card,
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  statusHeader: {
    marginBottom: Spacing.md,
  },
  statusTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.light.text,
  },
  statusDate: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  progressText: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.light.primary,
  },
  progressLabel: {
    fontSize: FontSizes.xs,
    color: Colors.light.textSecondary,
  },
  statsContainer: {
    flex: 1,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  statValue: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
    marginRight: Spacing.xs,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
  },
  nextDoseContainer: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  nextDoseLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
  },
  nextDoseMedicine: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.primary,
    marginTop: Spacing.xs,
  },
  profileFilter: {
    paddingVertical: Spacing.md,
  },
  profileChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.card,
    marginHorizontal: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  profileChipActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  profileChipText: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  profileChipTextActive: {
    color: '#FFFFFF',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  quickAction: {
    width: '48%',
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  quickActionEmoji: {
    fontSize: 24,
  },
  quickActionText: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.light.text,
  },
  scheduleSection: {
    paddingHorizontal: Spacing.md,
  },
  scheduleList: {
    gap: Spacing.sm,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  scheduleItemTaken: {
    borderColor: Colors.light.success + '30',
    backgroundColor: Colors.light.success + '10',
  },
  scheduleItemMissed: {
    borderColor: Colors.light.error + '30',
    backgroundColor: Colors.light.error + '10',
  },
  scheduleTime: {
    backgroundColor: Colors.light.primary + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginRight: Spacing.md,
  },
  scheduleTimeText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleMedicine: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
  },
  scheduleDosage: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
});