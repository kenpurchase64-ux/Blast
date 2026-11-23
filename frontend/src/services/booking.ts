import { apiFetch } from '../config/api';

export const bookingService = {
  async getAllBookings() {
    return apiFetch('/booking');
  },

  async getBookingById(id: string) {
    return apiFetch(`/booking/${id}`);
  },

  async updateBookingStatus(id: string, status: string) {
    return apiFetch(`/booking/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async searchGear(filters: {
    category?: string;
    location?: { lat: number; lng: number };
    radius?: number;
    providerType?: string;
    isAvailable?: boolean;
  }) {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.location) {
      params.append('lat', filters.location.lat.toString());
      params.append('lng', filters.location.lng.toString());
    }
    if (filters.radius) params.append('radius', filters.radius.toString());
    if (filters.providerType) params.append('providerType', filters.providerType);
    if (filters.isAvailable !== undefined) {
      params.append('isAvailable', filters.isAvailable.toString());
    }

    return apiFetch(`/booking/search?${params.toString()}`);
  },

  async createBooking(bookingData: any) {
    return apiFetch('/booking', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  },

  async getGearById(id: string) {
    return apiFetch(`/gear/${id}`);
  },

  /** Bookings belonging to the signed-in renter (JWT required). */
  async getMyBookings() {
    return apiFetch('/booking/mine');
  },

  /** Cancels a booking the signed-in renter owns (JWT required). */
  async cancelBooking(id: string) {
    return apiFetch(`/booking/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'cancelled' }),
    });
  },
};

