import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { SectionHeader, StatusBadge, EmptyState } from '../../src/components/common';
import { Colors, BorderRadius, FontSizes, Spacing, formatTime12Hour, formatDate } from '../../src/constants/theme';

type FilterType = 'all' | 'taken' | 'missed' | 'skipped';

export default function HistoryScreen() {
  const router = useRouter();
  const { doseHistory, medicines, profiles } = useApp();
  const [filter, setFilter] = useState<FilterType>('all');

  // Group history by date
  const groupedHistory = useMemo(() => {
    const filtered = filter === 'all' 
      ? doseHistory 
      : doseHistory.filter(h => h.status === filter);
    
    const sorted = [...filtered].sort((a, b) => 
      new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime()
    );
    
    const groups: Record<string, typeof sorted> = {};
    
    sorted.forEach(entry => {
      const dateKey = entry.date;
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(entry);
    });
    
    return groups;
  }, [doseHistory, filter]);

  const getMedicineName = (medicineId: string): string => {
    const medicine = medicines.find(m => m.id === medicineId);
    return medicine?.name || 'Unknown';
  };

  const getProfileName = (profileId: string): string => {
    const profile = profiles.find(p => p.id === profileId);
    return profile?.name || 'Unknown';
  };

  const calculateAdherence = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayHistory = doseHistory.filter(h => h.date === today);
    const total = todayHistory.length;
    const taken = todayHistory.filter(h => h.status === 'taken').length;
    
    if (total === 0) return 0;
    return Math.round((taken / total) * 100);
  };

  const calculateWeeklyAdherence = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekHistory = doseHistory.filter(h => 
      new Date(h.scheduledTime) >= weekAgo
    );
    const total = weekHistory.length;
    const taken = weekHistory.filter(h => h.status === 'taken').length;
    
    if (total === 0) return 0;
    return Math.round((taken / total) * 100);
  };

  const adherence = calculateAdherence();
  const weeklyAdherence = calculateWeeklyAdherence();

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'taken', label: 'Taken' },
    { key: 'missed', label: 'Missed' },
    { key: 'skipped', label: 'Skipped' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Stats Summary */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{adherence}%</Text>
            <Text style={styles.statLabel}>{"Today's Adherence"}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{weeklyAdherence}%</Text>
            <Text style={styles.statLabel}>Weekly Adherence</Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterContainer}>
          {filters.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterButton,
                filter === f.key && styles.filterButtonActive,
              ]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[
                styles.filterText,
                filter === f.key && styles.filterTextActive,
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* History List */}
        {Object.keys(groupedHistory).length === 0 ? (
          <EmptyState
            type="history"
            title="No history yet"
            message="Your medicine history will appear here"
          />
        ) : (
          <View style={styles.historyList}>
            {Object.entries(groupedHistory).map(([date, entries]) => (
              <View key={date} style={styles.dateGroup}>
                <SectionHeader 
                  title={formatDate(date)} 
                  subtitle={`${entries.length} dose${entries.length !== 1 ? 's' : ''}`}
                />
                
                {entries.map(entry => (
                  <TouchableOpacity
                    key={entry.id}
                    style={styles.historyItem}
                    onPress={() => router.push(`/MedicineDetails?id=${entry.medicineId}`)}
                  >
                    <View style={styles.historyTime}>
                      <Text style={styles.timeText}>
                        {formatTime12Hour(entry.scheduledTime.split(' ')[1] || '')}
                      </Text>
                    </View>
                    <View style={styles.historyContent}>
                      <Text style={styles.medicineName}>
                        {getMedicineName(entry.medicineId)}
                      </Text>
                      <Text style={styles.profileName}>
                        {getProfileName(entry.profileId)}
                      </Text>
                    </View>
                    <StatusBadge status={entry.status} />
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>
        )}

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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  statValue: {
    fontSize: FontSizes.xxxl,
    fontWeight: '700',
    color: Colors.light.primary,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  filterButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  filterButtonActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterText: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  historyList: {
    paddingHorizontal: Spacing.md,
  },
  dateGroup: {
    marginBottom: Spacing.lg,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  historyTime: {
    backgroundColor: Colors.light.primary + '15',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginRight: Spacing.md,
    minWidth: 70,
    alignItems: 'center',
  },
  timeText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  historyContent: {
    flex: 1,
  },
  medicineName: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.light.text,
  },
  profileName: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
});