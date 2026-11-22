import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Plus, Trash2, Upload } from 'lucide-react-native';
import { manufacturerService } from '../../services/manufacturer';
import { useAuth } from '../../context/AuthContext';

const InventoryBulkUpload = () => {
  const { user } = useAuth();
  const [batchName, setBatchName] = useState('');
  const [items, setItems] = useState([{ name: '', model: '', condition: 'new' }]);
  const [loading, setLoading] = useState(false);
  // Prefer the signed-in manufacturer's own id; fall back to the demo id.
  const manufacturerId =
    user?.role === 'manufacturer' && user?.id ? user.id : 'mock_id_123';

  const handleAddItem = () => {
    setItems([...items, { name: '', model: '', condition: 'new' }]);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleInputChange = (index: number, field: string, value: string) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleUpload = async () => {
    if (!batchName || items.length === 0 || items.some(item => !item.name)) {
      Alert.alert('Error', 'Please provide a batch name and at least one item with a name.');
      return;
    }

    setLoading(true);
    try {
      await manufacturerService.bulkUploadGear(batchName, items, manufacturerId);
      Alert.alert('Success', 'Inventory uploaded successfully!');
      setBatchName('');
      setItems([{ name: '', model: '', condition: 'new' }]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to upload inventory.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Bulk Inventory Upload</Text>
      <Text style={styles.subtitle}>Add multiple items to your fleet at once.</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Batch Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Summer 2026 Kayaks"
          value={batchName}
          onChangeText={setBatchName}
        />
      </View>

      <Text style={styles.label}>Gear Items</Text>
      {items.map((item, index) => (
        <View key={index} style={styles.itemRow}>
          <TextInput
            style={[styles.input, { flex: 2 }]}
            placeholder="Item Name"
            value={item.name}
            onChangeText={(val) => handleInputChange(index, 'name', val)}
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Model"
            value={item.model}
            onChangeText={(val) => handleInputChange(index, 'model', val)}
          />
          <TouchableOpacity 
            onPress={() => handleRemoveItem(index)}
            style={styles.removeButton}
          >
            <Trash2 size={20} color="#e74c3c" />
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
        <Plus size={20} color="#fff" />
        <Text style={styles.addButtonText}>Add Item</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.uploadButton, loading && { backgroundColor: '#bdc3c7' }]} 
        onPress={handleUpload}
        disabled={loading}
      >
        <Upload size={20} color="#fff" />
        <Text style={styles.uploadButtonText}>{loading ? 'Uploading...' : 'Upload Batch'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f4f7f6',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  removeButton: {
    padding: 8,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#3498db',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  uploadButton: {
    backgroundColor: '#2ecc71',
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 10,
  },
});

export default InventoryBulkUpload;
