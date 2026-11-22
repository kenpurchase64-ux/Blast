import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const LogisticsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Logistics Marketplace</Text>
      <Text style={styles.subtitle}>Manage deliveries and partner assignments.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#f4f7f6',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});

export default LogisticsScreen;
