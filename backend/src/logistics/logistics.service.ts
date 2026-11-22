import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';

@Injectable()
export class LogisticsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get supabase() {
    return this.supabaseService.getSupabase();
  }

  // Create a delivery request for a large item booking
  async createDeliveryRequest(bookingId: string, deliveryType: 'pickup' | 'delivery' | 'round_trip' = 'delivery') {
    const { data: booking } = await this.supabase
      .from('bookings')
      .select('*, is_large_item, total_price, requires_trailer, start_date')
      .eq('id', bookingId)
      .single();

    if (!booking || !booking.is_large_item) {
      throw new BadRequestException('This booking does not require delivery.');
    }

    // Determine transport type based on equipment requirements
    let transportType = 'standard';
    let estimatedCost = 25;

    if (booking.is_large_item) {
      // If it's large, it needs a vehicle
      transportType = booking.requires_trailer ? 'heavy_haul' : 'utility_vehicle';
      estimatedCost = booking.requires_trailer ? 120 : 75;
    } else if (booking.total_price > 100) {
      // Even small items with high value might need specialized handling
      transportType = 'premium_courier';
      estimatedCost = 40;
    }

    const { data, error } = await this.supabase
      .from('deliveries')
      .insert([{
        booking_id: bookingId,
        status: 'pending',
        transport_type: transportType,
        delivery_type: deliveryType,
        scheduled_at: new Date(booking.start_date).toISOString(),
        estimated_cost: estimatedCost
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Register a new delivery partner (local small business)
  async registerDeliveryPartner(partnerData: any) {
    const { data, error } = await this.supabase
      .from('delivery_partners')
      .insert([partnerData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get all delivery partners (for the main app)
  async getAllPartners() {
    const { data, error } = await this.supabase
      .from('delivery_partners')
      .select('*');

    if (error) throw error;
    return data;
  }

  // Get a specific partner's profile
  async getPartnerProfile(partnerId: string) {
    const { data, error } = await this.supabase
      .from('delivery_partners')
      .select('*')
      .eq('id', partnerId)
      .single();

    if (error) throw error;
    return data;
  }

  // Get pending delivery requests for delivery partners
  // Added transportType filter to allow partners to filter by their vehicle type
  async getPendingRequests(transportType?: string) {
    let query = this.supabase
      .from('deliveries')
      .select('*')
      .eq('status', 'pending')
      .order('scheduled_at', { ascending: true });

    if (transportType) {
      query = query.eq('transport_type', transportType);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
  }

  // Get a partner's deliveries (history and active)
  async getPartnerDeliveries(partnerId: string) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .select('*')
      .eq('delivery_partner_id', partnerId)
      .order('scheduled_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Accept a delivery request
  async acceptDelivery(deliveryId: string, partnerId: string) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .update({
        delivery_partner_id: partnerId,
        status: 'assigned'
      })
      .eq('id', deliveryId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Get a single delivery by id (used by the tracking screen)
  async getDeliveryById(deliveryId: string) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (error) throw error;
    return data;
  }

  // Update delivery status
  async updateDeliveryStatus(deliveryId: string, status: string) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .update({ status })
      .eq('id', deliveryId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Update real-time GPS coordinates
  async updateLocation(deliveryId: string, latitude: number, longitude: number) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .update({
        latitude,
        longitude
      })
      .eq('id', deliveryId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Complete delivery and finalize cost
  async completeDelivery(deliveryId: string, finalCost: number) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .update({
        status: 'completed',
        final_cost: finalCost
      })
      .eq('id', deliveryId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
