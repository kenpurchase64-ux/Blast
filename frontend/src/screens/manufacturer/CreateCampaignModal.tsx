import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Modal, ScrollView } from 'react-native';

const CreateCampaignModal = ({ visible, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    campaign_type: 'standard',
    status: 'inactive',
    start_date: '',
    end_date: '',
    discount_percentage: '0',
    free_duration_hours: '0',
  });

  const [selectedGear, setSelectedGear] = useState([]);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name) {
      alert('Please fill in a name');
      return;
    }
    setLoading(true);
    try {
      await onAdd(formData);
      setFormData({
        name: '',
        description: '',
        campaign_type: 'standard',
        status: 'inactive',
        start_date: '',
        end_date: '',
        discount_percentage: '0',
        free_duration_hours: '0',
      });
      setSelectedGear([]);
      onClose();
    } catch (error) {
      alert('Error creating campaign: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Create New Campaign</Text>
          <ScrollView>
            <TextInput
              style={styles.input}
              placeholder="Campaign Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
            <TextInput
              style={[styles.input, { height: 100 }]}
              placeholder="Description"
              multiline
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
            />
            <Text style={styles.label}>Campaign Type</Text>
            <View style={styles.row}>
              {['standard', 'limited', 'seasonal'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, formData.campaign_type === type && styles.selectedChip]}
                  onPress={() => setFormData({ ...formData, campaign_type: type })}
                >
                  <Text style={[styles.chipText, formData.campaign_type === type && styles.selectedChipText]}>{type.replace('_', ' ').toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Status</Text>
            <View style={styles.row}>
              {['active', 'inactive'].map((stat) => (
                <TouchableOpacity
                  key={stat}
                  style={[styles.chip, formData.status === stat && styles.selectedChip]}
                  onPress={() => setFormData({ ...formData, status: stat })}
                >
                  <Text style={[styles.chipText, formData.status === stat && styles.selectedChipText]}>{stat.replace('_', ' ').toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Start Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={formData.start_date}
              onChangeText={(text) => setFormData({ ...formData, start_date: text })}
            />
            <Text style={styles.label}>End Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={formData.end_date}
              onChangeText={(text) => setFormData({ ...formData, end_date: text })}
            />
            <Text style={styles.label}>Discount %</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              keyboardType="numeric"
              value={formData.discount_percentage}
              onChangeText={(text) => setFormData({ ...formData, discount_percentage: text })}
            />
            <Text style={styles.label}>Free Duration (Hours)</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              keyboardType="numeric"
              value={formData.free_duration_hours}
              onChangeText={(text) => setFormData({ ...formData, free_duration_hours: text })}
            />
            <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Campaign'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1a1a1a',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#666',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },
  selectedChip: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  chipText: {
    color: '#666',
  },
  selectedChipText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginTop: 15,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
});

export default CreateCampaignModal;
