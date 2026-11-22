import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

interface GearItem {
  id: string;
  name: string;
  model: string;
  condition: string;
  status: string;
  maintenanceDue: string;
}

interface InventoryListProps {
  data: GearItem[];
}

export const InventoryList = ({ data }: InventoryListProps) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <View style={styles.info}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.model}>{item.model}</Text>
          </View>
          <View style={styles.meta}>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, { color: item.status === 'rented' ? '#2ecc71' : '#e74c3c' }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.condition}>{item.condition}</Text>
          </View>
        </View>
      )}
      contentContainerStyle={{ paddingBottom: 20 }}
    />
  );
};

const styles = StyleSheet.create({
  item: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  info: {
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  model: {
    fontSize: 14,
    color: '#666',
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  condition: {
    fontSize: 12,
    color: '#888',
  },
});
