import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, StatusBar, ActivityIndicator } from 'react-native';
import { useFleetData } from '../../hooks/useFleetData';
import { useCampaignsData } from '../../hooks/useCampaignsData';
import { useAuth } from '../../context/AuthContext';

const ManufacturerDashboard = () => {
  const { user } = useAuth();
  // Prefer the signed-in manufacturer's own id; fall back to the demo id.
  const manufacturerId =
    user?.role === 'manufacturer' && user?.id ? user.id : 'dummy-manufacturer-id';
  
  const { overview, loading: fleetLoading, error: fleetError } = useFleetData(manufacturerId);
  const { campaigns, loading: campaignLoading, error: campaignError } = useCampaignsData(manufacturerId);

  const isLoading = fleetLoading || campaignLoading;

  if (fleetError || campaignError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.errorText}>Error loading dashboard data: {fleetError || campaignError}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Manufacturer Portal</Text>
          <Text style={styles.subtitle}>Overview of your fleet and campaigns</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color="#007bff" style={{ marginVertical: 50 }} />
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Fleet</Text>
                <Text style={styles.statValue}>{overview?.total_count || 0}</Text>
              </View>
              <View style={[styles.statCard, styles.activeCard]}>
                <Text style={styles.statLabel}>Active Units</Text>
                <Text style={styles.statValue}>{overview?.active_rentals_count || 0}</Text>
              </View>
              <View style={[styles.statCard, styles.maintenanceCard]}>
                <Text style={styles.statLabel}>In Maintenance</Text>
                <Text style={styles.statValue}>{overview?.maintenance_count || 0}</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Active Campaigns</Text>
            {campaigns && campaigns.length > 0 ? (
              campaigns.map((campaign) => (
                <View key={campaign.id} style={styles.campaignCard}>
                  <View>
                    <Text style={styles.campaignName}>{campaign.name}</Text>
                    <Text style={styles.campaignStatus}>{campaign.status}</Text>
                  </View>
                  <Text style={styles.campaignReach}>Reach: {campaign.reach || 'N/A'}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>No active campaigns found.</Text>
            )}

            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.buttonText}>+ Add New Fleet Unit</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#6c757d' }]}>
              <Text style={styles.buttonText}>Create New Campaign</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    width: '30%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activeCard: {
    backgroundColor: '#e7f3ff',
    borderColor: '#007bff',
  },
  maintenanceCard: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffc107',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#1a1a1a',
  },
  campaignCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  campaignName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  campaignStatus: {
    fontSize: 14,
    color: '#007bff',
    marginTop: 4,
  },
  campaignReach: {
    fontSize: 14,
    color: '#888',
  },
  actionButton: {
    backgroundColor: '#007bff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 50,
  },
  noDataText: {
    color: '#888',
    marginBottom: 20,
  },
});

export default ManufacturerDashboard;
