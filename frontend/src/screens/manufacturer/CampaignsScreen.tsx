import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CampaignsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Campaign Management</Text>
      <Text style={styles.subtitle}>Manage your active and upcoming equipment campaigns.</Text>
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

export default CampaignsScreen;
