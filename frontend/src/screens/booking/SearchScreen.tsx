import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { bookingService } from '../../services/booking';
import FilterBar from '../../components/Booking/FilterBar';
import EquipmentCard from '../../components/Booking/EquipmentCard';

const SearchScreen = ({ navigation }: any) => {
  const [gear, setGear] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    lat: '',
    lng: '',
    radius: '10',
    providerType: '',
    isAvailable: true,
  });

  const handleSearch = async () => {
    setLoading(true);
    try {
      const results = await bookingService.searchGear({
        category: filters.category,
        location: { lat: parseFloat(filters.lat), lng: parseFloat(filters.lng) },
        radius: parseInt(filters.radius),
        providerType: filters.providerType,
        isAvailable: filters.isAvailable,
      });
      setGear(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find Adventure Gear</Text>
      
      <FilterBar 
        filters={filters} 
        setFilters={setFilters} 
        onSearch={handleSearch} 
        loading={loading} 
      />

      <ScrollView style={styles.resultsList}>
        {loading ? (
          <Text style={styles.loadingText}>Searching for gear...</Text>
        ) : gear.length > 0 ? (
          gear.map((item: any) => (
            <EquipmentCard 
              key={item.id} 
              item={item} 
              onPress={() => navigation.navigate('Selection', { itemId: item.id })} 
            />
          ))
        ) : (
          <Text style={styles.noResults}>No gear found. Try adjusting your filters.</Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 40,
  },
  resultsList: {
    flex: 1,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
  noResults: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#999',
  },
});

export default SearchScreen;
