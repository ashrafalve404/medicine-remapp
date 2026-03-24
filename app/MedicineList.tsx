import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { AppInput, EmptyState } from '../src/components/common';
import { MedicineCard } from '../src/components/medicine';
import { Colors, BorderRadius, FontSizes, Spacing } from '../src/constants/theme';

type FilterType = 'all' | 'active' | 'completed';

export default function MedicineList() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { medicines, profiles } = useApp();
  
  const profileIdParam = params.profileId as string | undefined;
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredMedicines = useMemo(() => {
    let result = medicines;
    
    // Filter by profile if provided
    if (profileIdParam) {
      result = result.filter(m => m.profileId === profileIdParam);
    }
    
    // Filter by search
    if (searchQuery.trim()) {
      result = result.filter(m => 
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filter by status
    if (filter === 'active') {
      result = result.filter(m => m.active);
    } else if (filter === 'completed') {
      result = result.filter(m => !m.active);
    }
    
    return result;
  }, [medicines, profileIdParam, searchQuery, filter]);

  const getProfileName = (pId: string): string => {
    const profile = profiles.find(p => p.id === pId);
    return profile?.name || 'Unknown';
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={styles.searchContainer}>
          <AppInput
            placeholder="Search medicines..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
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

        {/* Medicine List */}
        {filteredMedicines.length === 0 ? (
          <EmptyState
            type="medicine"
            title="No medicines found"
            message={searchQuery ? "Try a different search term" : "Add your first medicine"}
            actionText={searchQuery ? undefined : "Add Medicine"}
            onAction={searchQuery ? undefined : () => router.push('/AddMedicine')}
          />
        ) : (
          <View style={styles.medicineList}>
            {filteredMedicines.map(medicine => (
              <MedicineCard
                key={medicine.id}
                medicine={medicine}
                profileName={getProfileName(medicine.profileId)}
                onPress={() => router.push(`/MedicineDetails?id=${medicine.id}`)}
              />
            ))}
          </View>
        )}

        {/* Floating Add Button */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/AddMedicine')}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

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
  searchContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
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
  medicineList: {
    paddingBottom: Spacing.lg,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
    marginTop: -2,
  },
});