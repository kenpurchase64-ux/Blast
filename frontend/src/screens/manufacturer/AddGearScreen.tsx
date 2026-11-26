import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { gearService, GearPhoto } from '../../services/gear';
import { Colors } from '../../theme/colors';

const CATEGORIES = ['Kayaks', 'Paddleboards', 'Bicycles', 'Boats & Excursions', 'Guided Hikes', 'Instruction', 'Camping', 'Other'];
const CONDITIONS = ['new', 'used', 'well_used'];

const AddGearScreen = ({ navigation }: any) => {
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Kayaks');
  const [condition, setCondition] = useState('new');
  const [pricePerHour, setPricePerHour] = useState('');
  const [pricePerDay, setPricePerDay] = useState('');
  const [photo, setPhoto] = useState<GearPhoto | null>(null);
  const [saving, setSaving] = useState(false);
  const [duration, setDuration] = useState('');
  const [meetingPoint, setMeetingPoint] = useState('');
  const [included, setIncluded] = useState('');

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to add gear photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets?.length) {
      setPhoto({
        uri: result.assets[0].uri,
        name: `gear_${Date.now()}.jpg`,
        type: 'image/jpeg',
      });
    }
  };

  const submit = async () => {
    if (!name.trim()) {
      Alert.alert('Missing info', 'Give the gear a name.');
      return;
    }
    if (user?.role !== 'manufacturer' && user?.role !== 'host') {
      Alert.alert('Host account required', 'Only host and manufacturer accounts can add gear.');
      return;
    }

    setSaving(true);
    try {
      const fullDescription = [
        description.trim(),
        duration.trim() && `⏱ Duration: ${duration.trim()}`,
        meetingPoint.trim() && `📍 Meeting point: ${meetingPoint.trim()}`,
        included.trim() && `✅ What's included: ${included.trim()}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      await gearService.createGear(
        {
          name: name.trim(),
          model: model.trim(),
          description: fullDescription,
          category,
          condition,
          provider_type: 'manufacturer',
          listing_type: 'standard',
          status: 'available',
          is_available: 'true',
          price_per_hour: pricePerHour || '0',
          price_per_day: pricePerDay || '0',
          manufacturer_id: user.id,
        },
        photo,
      );
      Alert.alert('Success', `${name.trim()} is now listed on the marketplace.`);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not add gear');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Add Gear</Text>
      <Text style={styles.subtitle}>List equipment, excursions, guided hikes or instruction.</Text>

      {/* Photo picker */}
      <TouchableOpacity style={styles.photoPicker} onPress={pickPhoto}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoEmoji}>📷</Text>
            <Text style={styles.photoText}>Tap to choose a photo</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Name *</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Sea Kayak Pro" placeholderTextColor="#999" />

      <Text style={styles.label}>Model</Text>
      <TextInput style={styles.input} value={model} onChangeText={setModel} placeholder="e.g. AquaGlide X2" placeholderTextColor="#999" />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, category === c && styles.chipActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Condition</Text>
      <View style={styles.chipRow}>
        {CONDITIONS.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, condition === c && styles.chipActive]}
            onPress={() => setCondition(c)}
          >
            <Text style={[styles.chipText, condition === c && styles.chipTextActive]}>
              {c.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Price per hour ($)</Text>
      <TextInput
        style={styles.input}
        value={pricePerHour}
        onChangeText={setPricePerHour}
        placeholder="12"
        placeholderTextColor="#999"
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Price per day ($)</Text>
      <TextInput
        style={styles.input}
        value={pricePerDay}
        onChangeText={setPricePerDay}
        placeholder="60"
        placeholderTextColor="#999"
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Condition, accessories, pickup notes…"
        placeholderTextColor="#999"
        multiline
      />

      <Text style={styles.label}>Duration — great for excursions, hikes and lessons</Text>
      <TextInput style={styles.input} value={duration} onChangeText={setDuration} placeholder="e.g. 4 hours, full day" placeholderTextColor="#999" />

      <Text style={styles.label}>Meeting point</Text>
      <TextInput style={styles.input} value={meetingPoint} onChangeText={setMeetingPoint} placeholder="e.g. Le Morne public beach" placeholderTextColor="#999" />

      <Text style={styles.label}>What's included</Text>
      <TextInput style={[styles.input, styles.textArea]} value={included} onChangeText={setIncluded} placeholder="e.g. Guide, safety gear, refreshments" placeholderTextColor="#999" multiline />

      <TouchableOpacity style={[styles.submitButton, saving && styles.buttonDisabled]} onPress={submit} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>List Gear</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4, marginBottom: 20 },
  photoPicker: {
    height: 180,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    backgroundColor: '#fff',
  },
  photoPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  photoEmoji: { fontSize: 36 },
  photoText: { color: '#666', marginTop: 6 },
  photoPreview: { width: '100%', height: '100%' },
  label: { fontSize: 14, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 14,
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: '#fff' },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: '#444', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  submitButton: { backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});

export default AddGearScreen;
