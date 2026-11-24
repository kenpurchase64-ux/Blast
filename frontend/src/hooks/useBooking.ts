import { useState } from 'react';
import { Alert } from 'react-native';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export const useBooking = () => {
  const [isBooking, setIsBooking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = async (bookingData: any) => {
    setIsBooking(true);
    setLoading(true);
    setError(null);

    try {
      // 1. Create booking on the backend (also creates the Stripe PaymentIntent)
      const response = await fetch(`${API_BASE_URL}/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(bookingData),
      });

      const booking = await response.json();
      if (!response.ok) {
        throw new Error(booking?.message || booking?.error || 'Failed to create booking');
      }

      // 2. Card payment confirmation — requires the Stripe native module,
      // which is temporarily removed from the build (Stripe shipped an
      // Android release pointing at an unpublished Google artifact).
      // Re-add @stripe/stripe-react-native when payments go live.
      if (booking.client_secret) {
        throw new Error('Card payments are not enabled in this build yet.');
      }

      return { success: true, booking };
    } catch (err: any) {
      const message = err?.message || 'An unexpected error occurred';
      setError(message);
      Alert.alert('Booking Error', message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
      setIsBooking(false);
    }
  };

  return {
    createBooking,
    isBooking,
    loading,
    error,
  };
};

