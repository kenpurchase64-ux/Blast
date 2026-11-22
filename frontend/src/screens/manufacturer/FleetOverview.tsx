import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, ScrollView } from 'react-native';
import { StatCard } from '../../components/manufacturer/StatCard';
import { InventoryList } from '../../components/manufacturer/InventoryList';
import { QuickActions } from '../../components/manufacturer/QuickActions';
import { LayoutDashboard, Package, Truck, AlertTriangle } from 'lucide-react-native';
import { manufacturerService } from '../../services/manufacturer';
import { useAuth } from '../../context/AuthContext';

const FleetOverview = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [inventory, setInventory] = useState([]);
  const [error, setError] = useState('');

  // Prefer the signed-in manufacturer's own id; fall back to the demo id.
  const manufacturerId =
    user?.role === 'manufacturer' && user?.id ? user.id : 'mock_id_123';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [overviewData, inventoryData] = await Promise.all([
          manufacturerService.getFleetOverview(manufacturerId),
          manufacturerService.getInventory(manufacturerId),
        ]);
        setOverview(overviewData);
        setInventory(inventoryData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2ecc71" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error loading data: {error}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerContainer}>
        <Text style={styles.welcomeText}>Welcome back, Fleet Manager</Text>
        <Text style={styles.subtitle}>Here's what's happening with your equipment today.</Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          title="Total Assets"
          value={overview?.total_count || 0}
          icon={Package}
          color="#3498db"
        />
        <StatCard
          title="Active Rentals"
          value={overview?.active_rentals_count || 0}
          icon={LayoutDashboard}
          color="#2ecc71"
        />
        <StatCard
          title="Maintenance"
          value={overview?.maintenance_count || 0}
          icon={AlertTriangle}
          color="#e74c3c"
        />
      </View>

      <QuickActions />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Truck size={20} color="#333" />
          <Text style={styles.sectionTitle}>Recent Inventory</Text>
        </View>
        <InventoryList data={inventory} />
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>Need help? Contact our support team for fleet management assistance.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
    backgroundColor: '#f4f7f6',
  },
  headerContainer: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#eee',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#1a1a1a',
  },
  footer: {
    marginTop: 32,
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default FleetOverview;

