import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Colors } from '../../theme/colors';
import StatsCard from '../../components/StatsCard';
import StatusBadge from '../../components/StatusBadge';
import FleetItem from '../../components/FleetItem';
import { useFleetData } from '../../hooks/useFleetData';

const FleetDashboard = () => {
  const { items, overview, loading, error } = useFleetData('123'); // Placeholder ID

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading Dashboard...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Manufacturer Portal</Text>
          <Text style={styles.subtitle}>Fleet Management Dashboard</Text>
        </View>

        <View style={styles.statsRow}>
          <StatsCard 
            title="Total Fleet" 
            value={overview?.total_count || '0'} 
            subtitle="Active items" 
            color="primary" 
          />
          <StatsCard 
            title="Active Rentals" 
            value={overview?.active_rentals_count || '0'} 
            subtitle="Currently out" 
            color="secondary" 
          />
          <StatsCard 
            title="Maintenance" 
            value={overview?.maintenance_count || '0'} 
            subtitle="Needs attention" 
            color="danger" 
          />
        </View>

        <View style={styles.alertBox}>
          <Text style={styles.alertTitle}>⚠️ Maintenance Alerts</Text>
          <Text style={styles.alertText}>
            {overview?.maintenance_count > 0 
              ? `${overview.maintenance_count} items require immediate service attention. Check the "Maintenance" tab for full details.`
              : 'No items require immediate service attention.'}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Inventory Overview</Text>
        </View>

        {items.map((item) => (
          <FleetItem
            key={item.id}
            id={item.id}
            name={item.name}
            model={item.model}
            condition={item.condition}
            status={item.status}
            maintenanceDue={item.maintenanceDue}
          />
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Showing {items.length} of {overview?.total_count || '0'} items</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
    marginTop: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: 25,
  },
  alertBox: {
    backgroundColor: '#FFEBEE',
    padding: 16,
    borderRadius: 12,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: '#D93025',
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D93025',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 14,
    color: '#B71C1C',
  },
  sectionHeader: {
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  footer: {
    marginTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
});

export default FleetDashboard;
