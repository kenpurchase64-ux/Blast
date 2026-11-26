import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useBooking } from '../../hooks/useBooking';
import { useAuth } from '../../context/AuthContext';

const BookingConfirm = ({ route, navigation }: any) => {
  const { 
    gearId, 
    totalPrice, 
    startDate, 
    endDate, 
    logisticsType, 
    requiresTrailer, 
    listingType, 
    campaignId,
    persons 
  } = route.params;

  const { createBooking, loading } = useBooking();
  const { user } = useAuth();
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = async () => {
    // Signed-in users book under their own account; guests book with a null
    // user_id (the backend stores it as null until auth is added).
    const bookingData = {
      gear_id: gearId,
      user_id: user?.id ?? null,
      start_date: startDate,
      end_date: endDate,
      logistics_type: logisticsType,
      campaign_id: campaignId || null,
      listing_type: listingType,
      requires_trailer: requiresTrailer,
      persons: persons || 1,
    };

    const result = await createBooking(bookingData);

    if (result.success) {
      setIsSuccess(true);
      Alert.alert('Success!', 'Your booking has been confirmed.');
    }
  };

  if (isSuccess) {
    return (
      <View style={styles.container}>
        <View style={styles.successCircle}>
          <Text style={styles.successIcon}>✓</Text>
        </View>
        <Text style={styles.title}>Booking Confirmed!</Text>
        <Text style={styles.info}>Your adventure is ready. We've notified the owner and the logistics team.</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('MyBookings')}>
          <Text style={styles.buttonText}>View My Bookings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Confirm Your Booking</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Equipment Details</Text>
        <Text style={styles.info}>Item ID: {gearId}</Text>
        <Text style={styles.info}>Listing Type: {listingType}</Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.cardTitle}>Schedule</Text>
        <Text style={styles.info}>Start: {startDate}</Text>
        <Text style={styles.info}>End: {endDate}</Text>
        {persons > 1 && <Text style={styles.info}>People: {persons}</Text>}
        
        <View style={styles.divider} />
        
        <Text style={styles.cardTitle}>Logistics</Text>
        <Text style={styles.info}>Type: {logisticsType}</Text>
        <Text style={styles.info}>Requires Trailer: {requiresTrailer ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.priceContainer}>
        <Text style={styles.priceLabel}>Total Estimated Price</Text>
        <Text style={styles.priceValue}>${totalPrice.toFixed(2)}</Text>
      </View>

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handlePayment}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Confirm & Pay Now</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    color: '#1a1a1a',
  },
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007bff',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  info: {
    fontSize: 16,
    color: '#444',
    marginBottom: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 15,
  },
  priceContainer: {
    backgroundColor: '#e7f3ff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 16,
    color: '#007bff',
    marginBottom: 5,
  },
  priceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  buttonDisabled: {
    backgroundColor: '#a0c4ff',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#28a745',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    alignSelf: 'center',
  },
  successIcon: {
    fontSize: 40,
    color: '#fff',
  },
});

export default BookingConfirm;
