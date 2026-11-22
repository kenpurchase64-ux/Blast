import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  ScrollView,
  Modal,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { useCampaignDetail } from '../../../hooks/useCampaignDetail';
import StatusBadge from '../../../components/StatusBadge';
import { Colors } from '../../../theme/colors';

const { width } = Dimensions.get('window');

const CampaignDetailScreen = ({ navigation, route }: any) => {
  const { id, manufacturerId } = route.params;
  const {
    campaign,
    mappedGear,
    allGears,
    loading,
    error,
    addGear,
    removeGear,
  } = useCampaignDetail(manufacturerId, id);

  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedGear, setSelectedGear] = useState<any>(null);
  const [addingGear, setAddingGear] = useState(false);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: Colors.background }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: Colors.background }]}>
        <Text style={[styles.errorText, { color: Colors.error }]}>Error: {error}</Text>
      </View>
    );
  }

  if (!campaign) {
    return (
      <View style={[styles.center, { backgroundColor: Colors.background }]}>
        <Text style={styles.errorText}>Campaign not found.</Text>
      </View>
    );
  }

  const handleAddGear = async () => {
    if (selectedGear) {
      setAddingGear(true);
      try {
        await addGear(selectedGear.id);
        setModalVisible(false);
        setSelectedGear(null);
      } catch (err) {
        // Error is handled in the hook (alert), but we should still stop loading
      } finally {
        setAddingGear(false);
      }
    }
  };

  const handleRemoveGear = (gearId: string) => {
    Alert.alert('Remove Gear', 'Are you sure you want to remove this gear from the campaign?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeGear(gearId),
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{campaign.name}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.statusContainer}>
          <StatusBadge status={campaign.is_active ? 'active' : 'inactive'} />
          <Text style={styles.dateText}>
            {new Date(campaign.start_date).toLocaleDateString()} - {new Date(campaign.end_date).toLocaleDateString()}
          </Text>
        </View>

        {campaign.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionLabel}>Description</Text>
            <Text style={styles.descriptionText}>{campaign.description}</Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mapped Gear ({mappedGear.length})</Text>
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: Colors.primary }]} 
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addButtonText}>+ Add Gear</Text>
          </TouchableOpacity>
        </View>

        {mappedGear.length === 0 ? (
          <Text style={styles.emptyText}>No gear mapped to this campaign yet.</Text>
        ) : (
          <FlatList
            data={mappedGear}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item }: any) => (
              <View style={styles.gearItem}>
                {item.image_url ? (
                  <Image 
                    source={{ uri: item.image_url }} 
                    style={styles.gearImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.gearImageContainer, {backgroundColor: '#eee'}]} />
                )}
                <View style={styles.gearInfo}>
                  <Text style={styles.gearName}>{item.name}</Text>
                  <TouchableOpacity 
                    onPress={() => handleRemoveGear(item.id)}
                    style={styles.removeButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </ScrollView>

      {/* Add Gear Modal */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Gear to Campaign</Text>
            <Text style={styles.modalSubtitle}>Select a piece of gear from the inventory</Text>
            
            <FlatList
              data={allGears}
              keyExtractor={(item: any) => item.id}
              renderItem={({ item }: any) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    selectedGear?.id === item.id && styles.modalItemSelected,
                  ]}
                  onPress={() => setSelectedGear(item)}
                >
                  <Text style={styles.modalItemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>No gears available in inventory.</Text>}
              contentContainerStyle={{ paddingBottom: 20 }}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.confirmButton]}
                onPress={handleAddGear}
                disabled={!selectedGear || addingGear}
              >
                {addingGear ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.actionButtonText}>Confirm Add</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  backButton: {
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  backButtonText: {
    fontSize: 20,
    color: '#000',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    gap: 10,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  descriptionContainer: {
    marginBottom: 30,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
  },
  descriptionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    padding: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  gearItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    gap: 16,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 2,
  },
  gearImageContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#eee',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gearImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  gearInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  gearName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  removeButton: {
    marginTop: 4,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
  },
  removeButtonText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalItemText: {
    fontSize: 15,
    color: '#333',
  },
  modalItemSelected: {
    backgroundColor: '#eef6ff',
    borderBottomWidth: 1,
    borderBottomColor: '#2196F3',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  actionButton: {
    padding: 14,
    borderRadius: 12,
    minWidth: 110,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  confirmButton: {
    backgroundColor: Colors.primary,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default CampaignDetailScreen;
