import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Linking,
} from 'react-native';
import { useApp } from '../src/context/AppContext';
import { AppButton, AppInput, EmptyState, ConfirmationModal } from '../src/components/common';
import { Colors, BorderRadius, FontSizes, Spacing } from '../src/constants/theme';

export default function EmergencyContacts() {
  const { emergencyContacts, addEmergencyContact, deleteEmergencyContact } = useApp();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<{ id: string; name: string } | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }
    
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }

    setIsLoading(true);
    try {
      await addEmergencyContact({
        name: name.trim(),
        relation: relation.trim() || 'Other',
        phone: phone.trim(),
      });
      setShowAddForm(false);
      setName('');
      setRelation('');
      setPhone('');
    } catch {
      Alert.alert('Error', 'Failed to add contact');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleSMS = (phoneNumber: string) => {
    Linking.openURL(`sms:${phoneNumber}`);
  };

  const handleDelete = (contact: { id: string; name: string }) => {
    setContactToDelete(contact);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (contactToDelete) {
      await deleteEmergencyContact(contactToDelete.id);
      setDeleteModalVisible(false);
      setContactToDelete(null);
    }
  };

  const relations = ['Doctor', 'Family', 'Friend', 'Neighbor', 'Other'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {!showAddForm ? (
          <>
            {emergencyContacts.length === 0 ? (
              <EmptyState
                type="alert"
                title="No emergency contacts"
                message="Add contacts for quick access in emergencies"
                actionText="Add Contact"
                onAction={() => setShowAddForm(true)}
              />
            ) : (
              <View style={styles.contactsList}>
                {emergencyContacts.map(contact => (
                  <View key={contact.id} style={styles.contactCard}>
                    <View style={styles.contactInfo}>
                      <Text style={styles.contactName}>{contact.name}</Text>
                      {contact.relation && (
                        <Text style={styles.contactRelation}>{contact.relation}</Text>
                      )}
                      <Text style={styles.contactPhone}>{contact.phone}</Text>
                    </View>
                    <View style={styles.contactActions}>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleCall(contact.phone)}
                      >
                        <Text style={styles.actionIcon}>📞</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleSMS(contact.phone)}
                      >
                        <Text style={styles.actionIcon}>💬</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.deleteAction]}
                        onPress={() => handleDelete({ id: contact.id, name: contact.name })}
                      >
                        <Text style={styles.actionIcon}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
            
            <View style={styles.addButtonContainer}>
              <AppButton
                title="Add Emergency Contact"
                onPress={() => setShowAddForm(true)}
              />
            </View>
          </>
        ) : (
          <View style={styles.form}>
            <Text style={styles.formTitle}>Add Emergency Contact</Text>
            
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
                  {relations.map(r => (
                    <TouchableOpacity
                      key={r}
                      style={[
                        styles.optionChip,
                        relation === r && styles.optionChipSelected,
                      ]}
                      onPress={() => setRelation(r)}
                    >
                      <Text style={[
                        styles.optionText,
                        relation === r && styles.optionTextSelected,
                      ]}>
                        {r}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
            
            <AppInput
              label="Phone Number"
              placeholder="Enter phone number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            
            <View style={styles.buttonContainer}>
              <AppButton
                title="Save Contact"
                onPress={handleSave}
                loading={isLoading}
              />
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => {
                  setShowAddForm(false);
                  setName('');
                  setRelation('');
                  setPhone('');
                }}
                style={styles.cancelButton}
              />
            </View>
          </View>
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>

      <ConfirmationModal
        visible={deleteModalVisible}
        title="Delete Contact"
        message={`Are you sure you want to delete ${contactToDelete?.name}?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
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
  contactsList: {
    padding: Spacing.md,
  },
  contactCard: {
    flexDirection: 'row',
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.light.text,
  },
  contactRelation: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  contactPhone: {
    fontSize: FontSizes.md,
    color: Colors.light.primary,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
  contactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteAction: {
    backgroundColor: Colors.light.error + '15',
  },
  actionIcon: {
    fontSize: 20,
  },
  addButtonContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  form: {
    padding: Spacing.lg,
  },
  formTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.lg,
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