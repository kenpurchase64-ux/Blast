import React from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';

interface FilterBarProps {
  filters: any;
  setFilters: (filters: any) => void;
  onSearch: () => void;
  loading: boolean;
}

const FilterBar: React.FC<FilterBarProps> = ({ filters, setFilters, onSearch, loading }) => {
  return (
    <View style={styles.filterBar}>
      <TextInput
        placeholder="Category (e.g. Kayak)"
        value={filters.category}
        onChangeText={(text) => setFilters({ ...filters, category: text })}
        style={styles.input}
      />
      <TextInput
        placeholder="Latitude"
        value={filters.lat}
        keyboardType="numeric"
        onChangeText={(text) => setFilters({ ...filters, lat: text })}
        style={styles.input}
      />
      <TextInput
        placeholder="Longitude"
        value={filters.lng}
        keyboardType="numeric"
        onChangeText={(text) => setFilters({ ...filters, lng: text })}
        style={styles.input}
      />
      <TextInput
        placeholder="Radius (km)"
        value={filters.radius}
        keyboardType="numeric"
        onChangeText={(text) => setFilters({ ...filters, radius: text })}
        style={styles.input}
      />
      <Button title={loading ? "Searching..." : "Search"} onPress={onSearch} disabled={loading} />
    </View>
  );
};

const styles = StyleSheet.create({
  filterBar: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginBottom: 10,
    borderRadius: 4,
  },
});

export default FilterBar;
