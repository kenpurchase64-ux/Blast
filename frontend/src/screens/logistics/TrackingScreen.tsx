import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  SafeAreaView, 
  ScrollView, 
  ActivityIndicator, 
  TouchableOpacity,
  Dimensions,
  StatusBar
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Colors } from '../../theme/colors';
import { Truck, Info, RefreshCw, MapPin, ChevronRight } from 'lucide-react-native';
import axios from 'axios';
import { API_BASE_URL, getAuthHeaders } from '../../config/api';

const { width } = Dimensions.get('window');

const TrackingScreen = ({ route }: any) => {
  const { deliveryId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [deliveryData, setDeliveryData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDeliveryData();
  }, [deliveryId]);

  const fetchDeliveryData = async () => {
    if (!deliveryId) return;
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/logistics/requests/${deliveryId}`, {
        headers: getAuthHeaders(),
      });
      setDeliveryData(response.data);
    } catch (err) {
      setError('Failed to fetch delivery data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchDeliveryData();
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={[styles.loadingText, { color: Colors.text }]}>Syncing with satellite...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <Text style={[styles.errorText, { color: Colors.error }]}>{error}</Text>
        <TouchableOpacity onPress={refreshData} style={styles.button}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>RETRY CONNECTION</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors.background }]}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>TRACKING ID</Text>
          <Text style={styles.headerTitle}>{deliveryId}</Text>
        </View>
        <TouchableOpacity onPress={refreshData} style={styles.refreshIconButton}>
          <RefreshCw color={Colors.primary} size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        {/* Map View - Prominent */}
        <View style={styles.mapWrapper}>
          <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: deliveryData?.latitude || 20.5937,
              longitude: deliveryData?.longitude || 57.5082,
              latitudeDelta: 0.03,
              longitudeDelta: 0.03,
            }}
          >
            {deliveryData?.latitude && deliveryData?.longitude && (
              <Marker
                coordinate={{
                  latitude: deliveryData.latitude,
                  longitude: deliveryData.longitude,
                }}
                title="Delivery Partner"
                description="Currently en route"
              >
                <View style={styles.markerContainer}>
                  <View style={[styles.markerIcon, { backgroundColor: Colors.primary }]} />
                  <View style={styles.liveDot} />
                </View>
              </Marker>
            )}
          </MapView>
          <View style={styles.mapOverlay}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>LIVE TRACKING</Text>
            </View>
          </View>
        </View>

        {/* Info Cards */}
        <View style={styles.cardSection}>
          
          {/* Status Card */}
          <View style={styles.premiumCard}>
            <View style={styles.statusRow}>
              <View style={[styles.iconCircle, { backgroundColor: Colors.primary + '15' }]}>
                <Truck color={Colors.primary} size={20} />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.cardLabel}>Current Status</Text>
                <View style={styles.statusRowLarge}>
                  <Text style={[styles.statusValue, { color: Colors.success }]}>
                    {deliveryData?.status?.toUpperCase() || 'IN TRANSIT'}
                  </Text>
                  {deliveryData?.status?.toLowerCase() === 'in transit' && (
                    <View style={styles.liveIndicator} />
                  )}
                </View>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.statusRow}>
              <View style={[styles.iconCircle, { backgroundColor: Colors.secondary + '15' }]}>
                <Info color={Colors.secondary} size={20} />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.cardLabel}>Estimated Cost</Text>
                <Text style={styles.statusValue}>${deliveryData?.final_cost?.toFixed(2) || '---'}</Text>
              </View>
            </View>
          </View>

          {/* Partner Card */}
          <View style={styles.premiumCard}>
            <View style={styles.statusRow}>
              <MapPin color={Colors.primary} size={20} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.cardLabel}>Delivery Partner</Text>
                <Text style={styles.partnerName}>
                  {deliveryData?.delivery_partner_name || 'Searching for partner...'}
                </Text>
              </View>
            </View>
            <View style={styles.statusRow}>
              <ChevronRight color={Colors.text} size={16} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.cardLabel}>Transport Type</Text>
                <Text style={styles.partnerDetails}>
                  {deliveryData?.delivery_type?.replace('_', ' ')}
                </Text>
              </View>
            </View>
          </View>

        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default TrackingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerSubtitle: {
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  refreshIconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: Colors.primary + '15',
  },
  mapWrapper: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  map: {
    flex: 1,
  },
  mapOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  statusBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  markerContainer: {
    alignItems: 'center',
  },
  markerIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
    marginTop: 2,
  },
  cardSection: {
    gap: 14,
  },
  premiumCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  statusRowLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  partnerName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  partnerDetails: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
});
