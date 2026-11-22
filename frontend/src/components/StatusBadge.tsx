import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

interface StatusBadgeProps {
  status: 'available' | 'rented' | 'maintenance' | 'inactive' | 'active';
  label?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'available':
        return {
          backgroundColor: '#E6F4EA',
          textColor: '#1E7E34',
          borderColor: '#1E7E34',
        };
      case 'rented':
        return {
          backgroundColor: '#E8F0FE',
          textColor: '#1967D2',
          borderColor: '#1967D2',
        };
      case 'maintenance':
        return {
          backgroundColor: '#FDEDEC',
          textColor: '#D93025',
          borderColor: '#D93025',
        };
      case 'active':
        return {
          backgroundColor: '#E8F5E9',
          textColor: '#2E7D32',
          borderColor: '#2E7D32',
        };
      case 'inactive':
        return {
          backgroundColor: '#F1F3F4',
          textColor: '#5F6368',
          borderColor: '#5F6368',
        };
      default:
        return {
          backgroundColor: '#F1F3F4',
          textColor: '#5F6368',
          borderColor: '#5F6368',
        };
    }
  };

  const styles_ = getStatusStyles();

  return (
    <View style={[styles.badge, { backgroundColor: styles_.backgroundColor, borderColor: styles_.borderColor }]}>
      <Text style={[styles.badgeText, { color: styles_.textColor }]}>
        {label || status.toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});

export default StatusBadge;
