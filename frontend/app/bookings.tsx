import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Link } from 'expo-router';
import { Head } from 'expo-router/head';
import SiteShell from '../src/site/SiteShell';
import { useAuth } from '../src/context/AuthContext';
import { bookingService } from '../src/services/booking';
import { Colors } from '../src/theme/colors';

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  pending: { bg: '#FFF3E0', fg: '#E65100' },
  confirmed: { bg: '#E3F2FD', fg: '#1565C0' },
  active: { bg: '#E8F5E9', fg: '#2E7D32' },
  completed: { bg: '#E0F2F1', fg: '#00695C' },
  cancelled: { bg: '#F5F5F5', fg: '#757575' },
};

const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      setBookings(await bookingService.getMyBookings());
    } catch (e: any) {
      setError(e?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const onCancel = async (booking: any) => {
    if (!window.confirm('Cancel this booking? This cannot be undone.')) return;
    try {
      await bookingService.cancelBooking(booking.id);
      load();
    } catch (e: any) {
      window.alert(e?.message || 'Could not cancel booking');
    }
  };

  return (
    <SiteShell>
      <Head>
        <title>Tide &amp; Trail — My Bookings</title>
        <meta
          name="description"
          content="Your Tide & Trail gear bookings and upcoming adventures."
        />
      </Head>

      {!user ? (
        <View style={styles.centerCard}>
          <Text style={styles.h1}>My Bookings</Text>
          <Text style={styles.lede}>Sign in to see your gear rentals.</Text>
          <Link href="/login" asChild>
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Sign in</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/marketplace" asChild>
            <TouchableOpacity style={styles.ghostButton}>
              <Text style={styles.ghostButtonText}>Browse the marketplace instead</Text>
            </TouchableOpacity>
          </Link>
        </View>
      ) : loading ? (
        <View style={styles.centerCard}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.centerCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={load}>
            <Text style={styles.primaryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text style={styles.h1}>My Bookings</Text>
            <TouchableOpacity onPress={load}>
              <Text style={styles.refreshText}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {bookings.length === 0 ? (
            <View style={styles.centerCard}>
              <Text style={styles.emptyTitle}>No bookings yet</Text>
              <Text style={styles.lede}>Your rentals will appear here once you book.</Text>
              <Link href="/marketplace" asChild>
                <TouchableOpacity style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Browse gear</Text>
                </TouchableOpacity>
              </Link>
            </View>
          ) : (
            bookings.map((booking) => {
              const status = (booking.status || 'pending').toLowerCase();
              const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
              const cancellable = status === 'pending' || status === 'confirmed';
              return (
                <View key={booking.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    {booking.gear?.image_url ? (
                      <Image source={{ uri: booking.gear.image_url }} style={styles.thumb} />
                    ) : (
                      <View style={[styles.thumb, styles.thumbPlaceholder]}>
                        <Text style={styles.thumbEmoji}>🛶</Text>
                      </View>
                    )}
                    <View style={styles.cardInfo}>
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
                      <Text style={[styles.badgeText, { color: colors.fg }]}>
                        {status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.cardBottom}>
                    <Text style={styles.price}>
                      ${Number(booking.total_price || 0).toFixed(2)}
                    </Text>
                    {cancellable ? (
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => onCancel(booking)}
                      >
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}
    </SiteShell>
  );
};

const styles = StyleSheet.create({
  list: { maxWidth: 720, width: '100%', alignSelf: 'center', marginTop: 8 },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshText: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  centerCard: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 14,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    marginTop: 16,
  },
  h1: { fontSize: 26, fontWeight: 'bold', color: '#111', marginBottom: 8 },
  lede: { fontSize: 15, color: '#666', marginBottom: 20, textAlign: 'center' },
  errorText: { color: '#D93025', marginBottom: 16, textAlign: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 6 },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginBottom: 10,
  },
  primaryButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  ghostButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  ghostButtonText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 64, height: 64, borderRadius: 12 },
  thumbPlaceholder: { backgroundColor: '#EEF3F8', justifyContent: 'center', alignItems: 'center' },
  thumbEmoji: { fontSize: 26 },
  cardInfo: { flex: 1 },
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
    borderTopColor: '#EFEFEF',
  },
  price: { fontSize: 16, fontWeight: 'bold', color: Colors.primary },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#D93025',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelButtonText: { color: '#D93025', fontWeight: '600', fontSize: 13 },
});

export default Bookings;