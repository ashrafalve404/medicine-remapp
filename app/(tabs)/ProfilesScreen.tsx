import React from 'react';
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
import { AppButton, EmptyState, ConfirmationModal } from '../../src/components/common';
import { ProfileCard } from '../../src/components/profile';
import { Colors, BorderRadius, FontSizes, Spacing } from '../../src/constants/theme';
import { Profile } from '../../src/types';

export default function ProfilesScreen() {
  const router = useRouter();
  const { profiles, medicines, deleteProfile, selectedProfileId, setSelectedProfileId } = useApp();
  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const [profileToDelete, setProfileToDelete] = React.useState<Profile | null>(null);

  const getMedicineCount = (profileId: string): number => {
    return medicines.filter(m => m.profileId === profileId).length;
  };

  const handleDeleteProfile = (profile: Profile) => {
    setProfileToDelete(profile);
    setDeleteModalVisible(true);
  };

  const confirmDeleteProfile = async () => {
    if (profileToDelete) {
      await deleteProfile(profileToDelete.id);
      setDeleteModalVisible(false);
      setProfileToDelete(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Info */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Family Profiles</Text>
          <Text style={styles.headerSubtitle}>
            Manage medicines for your family members
          </Text>
        </View>

        {/* Profiles List */}
        {profiles.length === 0 ? (
          <EmptyState
            type="profile"
            title="No profiles yet"
            message="Add family members to track their medicines"
            actionText="Add Profile"
            onAction={() => router.push('/AddProfile')}
          />
        ) : (
          <View style={styles.profilesList}>
            {profiles.map(profile => (
              <View key={profile.id} style={styles.profileItem}>
                <ProfileCard
                  profile={profile}
                  medicineCount={getMedicineCount(profile.id)}
                  selected={selectedProfileId === profile.id}
                  onPress={() => setSelectedProfileId(profile.id)}
                />
                <View style={styles.profileActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => router.push(`/MedicineList?profileId=${profile.id}`)}
                  >
                    <Text style={styles.actionButtonText}>View Medicines</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDeleteProfile(profile)}
                  >
                    <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Add Profile Button */}
        <View style={styles.addButtonContainer}>
          <AppButton
            title="Add Family Member"
            onPress={() => router.push('/AddProfile')}
            icon="+"
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        visible={deleteModalVisible}
        title="Delete Profile"
        message={`Are you sure you want to delete ${profileToDelete?.name}? This will also delete all their medicines and history.`}
        confirmLabel="Delete"
        onConfirm={confirmDeleteProfile}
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
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: Colors.light.text,
  },
  headerSubtitle: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  profilesList: {
    paddingHorizontal: Spacing.md,
  },
  profileItem: {
    marginBottom: Spacing.md,
  },
  profileActions: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  deleteButton: {
    backgroundColor: Colors.light.error + '15',
  },
  deleteButtonText: {
    color: Colors.light.error,
  },
  addButtonContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
});