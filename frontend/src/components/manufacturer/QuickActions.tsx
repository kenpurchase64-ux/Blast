import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PlusCircle, Calendar, Truck, Package } from 'lucide-react-native';

export const QuickActions = () => {
  const actions = [
    { id: 'add_gear', label: 'Add Gear', icon: Package, color: '#3498db' },
    { id: 'create_campaign', label: 'New Campaign', icon: Calendar, color: '#e67e22' },
    { id: 'logistics', label: 'Manage Logistics', icon: Truck, color: '#9b59b6' },
    { id: 'reports', label: 'View Reports', icon: PlusCircle, color: '#2ecc71' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quick Actions</Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <TouchableOpacity key={action.id} style={[styles.button, { backgroundColor: action.color + '1A' }]}>
            <action.icon size={24} color={action.color} />
            <Text style={[styles.buttonText, { color: action.color }]}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  button: {
    width: '48%',
    height: 100,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  buttonText: {
    marginTop: 8,
    fontWeight: 'bold',
    fontSize: 14,
  },
});
