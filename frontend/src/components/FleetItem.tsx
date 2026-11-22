import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';
import StatusBadge from './StatusBadge';

interface FleetItemProps {
  id: string;
  name: string;
  model: string;
  condition: 'new' | 'used' | 'well_used';
  status: 'available' | 'rented' | 'maintenance' | 'inactive';
  maintenanceDue?: string;
  onPress?: () => void;
}

const FleetItem: React.FC<FleetItemProps> = ({ 
  id, name, model, condition, status, maintenanceDue, onPress 
}) => {
  
  const conditionLabels: Record<string, string> = {
    new: 'New',
    used: 'Used',
    well_used: 'Well Used',
  };

  return (
    <TouchableOpacity style={styles.itemContainer} onPress={onPress}>
      <View style={styles.infoSection}>
        <View style={styles.header}>
          <Text style={styles.name}>{name}</Text>
          <StatusBadge status={status} />
        </View>
        <Text style={styles.model}>{model}</Text>
        <Text style={styles.condition}>Condition: {conditionLabels[condition]}</Text>
        {maintenanceDue && (
          <Text style={styles.maintenance}>Next Service: {maintenanceDue}</Text>
        )}
      </View>
      <View style={styles.actionSection}>
        <Text style={styles.actionText}>View Details</Text>
        <View style={styles.chevron} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  infoSection: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  model: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  condition: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  maintenance: {
    fontSize: 12,
    color: '#D93025', // Alert Red
    marginTop: 2,
    fontWeight: '500',
  },
  actionSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  actionText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  chevron: {
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: Colors.primary,
    transform: [{ rotate: '45deg' }],
    marginBottom: 4,
  },
});

export default FleetItem;
