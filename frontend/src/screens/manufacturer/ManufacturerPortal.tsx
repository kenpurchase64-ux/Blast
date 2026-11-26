import React, { useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FleetOverview from './FleetOverview';
import CampaignsScreen from './CampaignsScreen';
import LogisticsScreen from './LogisticsScreen';
import InventoryBulkUpload from './InventoryBulkUpload';
import AddGearScreen from './AddGearScreen';

const ManufacturerPortal = () => {
  const [currentScreen, setCurrentScreen] = useState('Overview');

  const renderContent = () => {
    switch (currentScreen) {
      case 'Overview':
        return <FleetOverview />;
      case 'Add Listing':
        return <AddGearScreen />;
      case 'Inventory':
        return <InventoryBulkUpload />;
      case 'Campaigns':
        return <CampaignsScreen />;
      case 'Logistics':
        return <LogisticsScreen />;
      default:
        return <FleetOverview />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manufacturer Portal</Text>
      </View>
      
      <View style={styles.tabBar}>
        {['Overview', 'Add Listing', 'Inventory', 'Campaigns', 'Logistics'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, currentScreen === tab && styles.activeTab]}
            onPress={() => setCurrentScreen(tab)}
          >
            <Text style={[styles.tabText, currentScreen === tab && styles.activeTabText]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {renderContent()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7f6',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: '#2ecc71',
  },
  tabText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 12,
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
});

export default ManufacturerPortal;

