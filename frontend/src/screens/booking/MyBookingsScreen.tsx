import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/booking';
import { Colors } from '../../theme/colors';

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  pending: { bg: '#FFF3E0', fg: '#E65100' },
  confirmed: { bg: '#E3F2FD', fg: '#1565C0' },
  active: { bg: '#E8F5E9', fg: '#2E7D32' },
  completed: { bg: '#E0F2F1', fg: '#00695C' },
  cancelled: { bg: '#F5F5F5', fg: '#757575' },
};

const MyBookingsScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setBookings(await bookingService.getMyBookings());
    } catch (e: any) {
      setError(e?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const onCancel = (booking: any) => {
    Alert.alert('Cancel booking', 'Cancel this booking? This cannot be undone.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: async () => {
          try {
            await bookingService.cancelBooking(booking.id);
            load();
          } catch (e: any) {
            Alert.alert('Error', e?.message || 'Could not cancel booking');
          }
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>Sign in to see your gear rentals.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Marketplace')}>
          <Text style={styles.skipText}>Browse marketplace instead</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={load}>
          <Text style={styles.primaryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={<Text style={styles.heading}>My Bookings</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptySubtitle}>Your rentals will appear here once you book.</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Marketplace')}>
              <Text style={styles.primaryButtonText}>Browse Gear</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <BookingCard booking={item} onCancel={onCancel} />
        )}
      />
    </View>
  );
};

const BookingCard = ({ booking, onCancel }: { booking: any; onCancel: (b: any) => void }) => {
  const status = (booking.status || 'pending').toLowerCase();
  const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const cancellable = status === 'pending' || status === 'confirmed';

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        {booking.gear?.image_url ? (
          <Image source={{ uri: booking.gear.image_url }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Text style={styles.thumbEmoji}>🛶</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.gearName}>{booking.gear?.name || 'Gear rental'}</Text>
          <Text style={styles.dates}>
            {new Date(booking.start_date).toLocaleDateString()} →{' '}
            {new Date(booking.end_date).toLocaleDateString()}
          </Text>
          {booking.gear?.location_name ? (
            <Text style={styles.location}>{booking.gear.location_name}</Text>
          ) : null}
        </View>
        <View style={[styles.badge, { backgroundColor: colors.bg }]}>
          <Text style={[styles.badgeText, { color: colors.fg }]}>{status.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.price}>${Number(booking.total_price || 0).toFixed(2)}</Text>
        {cancellable ? (
          <TouchableOpacity style={styles.cancelButton} onPress={() => onCancel(booking)}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff' },
  listContent: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 64, height: 64, borderRadius: 12 },
  thumbPlaceholder: { backgroundColor: '#EEF3F8', justifyContent: 'center', alignItems: 'center' },
  thumbEmoji: { fontSize: 26 },
  gearName: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
  dates: { fontSize: 13, color: '#444', marginTop: 2 },
  location: { fontSize: 12, color: '#888', marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: 'bold' },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  price: { fontSize: 16, fontWeight: 'bold', color: Colors.primary },
  cancelButton: { borderWidth: 1, borderColor: '#D93025', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  cancelButtonText: { color: '#D93025', fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', marginTop: 40, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
  emptySubtitle: { fontSize: 14, color: '#666', marginTop: 6, marginBottom: 20, textAlign: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 24, textAlign: 'center' },
  primaryButton: { backgroundColor: Colors.primary, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12, marginBottom: 12 },
  primaryButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  skipText: { color: Colors.primary, fontWeight: '600' },
  errorText: { color: '#D93025', marginBottom: 16, textAlign: 'center' },
});

export default MyBookingsScreen;
