import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Modal, ScrollView } from 'react-native';

const AddFleetUnitModal = ({ visible, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    model: '',
    condition: 'used',
    status: 'available',
    maintenanceDue: '',
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name || !formData.model) {
      alert('Please fill in name and model');
      return;
    }
    setLoading(true);
    try {
      await onAdd(formData);
      setFormData({ name: '', model: '', condition: 'used', status: 'available', maintenanceDue: '' });
      onClose();
    } catch (error) {
      alert('Error adding fleet unit: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Add New Fleet Unit</Text>
          <ScrollView>
            <TextInput
              style={styles.input}
              placeholder="Unit Name (e.g. Kayak #1)"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Model (e.g. Old Town Discovery)"
              value={formData.model}
              onChangeText={(text) => setFormData({ ...formData, model: text })}
            />
            <Text style={styles.label}>Condition</Text>
            <View style={styles.row}>
              {['new', 'used', 'well_used'].map((cond) => (
                <TouchableOpacity
                  key={cond}
                  style={[styles.chip, formData.condition === cond && styles.selectedChip]}
                  onPress={() => setFormData({ ...formData, condition: cond })}
                >
                  <Text style={[styles.chipText, formData.condition === cond && styles.selectedChipText]}>{cond.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Status</Text>
            <View style={styles.row}>
              {['available', 'rented', 'maintenance', 'inactive'].map((stat) => (
                <TouchableOpacity
                  key={stat}
                  style={[styles.chip, formData.status === stat && styles.selectedChip]}
                  onPress={() => setFormData({ ...formData, status: stat })}
                >
                  <Text style={[styles.chipText, formData.status === stat && styles.selectedChipText]}>{stat.replace('_', ' ').toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Next Maintenance Date (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={formData.maintenanceDue}
              onChangeText={(text) => setFormData({ ...formData, maintenanceDue: text })}
            />
            <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? 'Adding...' : 'Add Unit'}</Text>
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

export default AddFleetUnitModal;
