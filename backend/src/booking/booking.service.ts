import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { StripeService } from '../stripe/stripe.service';
import { LogisticsService } from '../logistics/logistics.service';
import { PricingService } from '../pricing/pricing.service';
import { GearService } from '../gear/gear.service';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class BookingService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly stripeService: StripeService,
    private readonly logisticsService: LogisticsService,
    private readonly pricingService: PricingService,
    private readonly gearService: GearService,
  ) {}

  private get supabase() {
    return this.supabaseService.getSupabase();
  }

  async findAll() {
    const { data, error } = await this.supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getBookingById(id: string) {
    const { data, error } = await this.supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async search(filters: {
    category?: string;
    location?: { lat: number; lng: number };
    radius?: number;
    providerType?: string;
    isAvailable?: boolean;
  }) {
    return this.gearService.searchGear(filters);
  }

  async updateBookingStatus(id: string, status: string) {
    const { error } = await this.supabase
      .from('bookings')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    return { success: true };
  }

  /** Bookings belonging to one renter, with gear details for the card UI. */
  async getMyBookings(userId: string) {
    const { data, error } = await this.supabase
      .from('bookings')
      .select('*, gear(name, image_url, location_name, category)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async createBooking(bookingData: any) {
    const { gear_id, user_id, start_date, end_date, logistics_type, campaign_id, listing_type } = bookingData;

    // Group size for per-person offerings (excursions, hikes, instruction);
    // defaults to 1 for plain gear rental.
    const personsRaw = Number(bookingData.persons);
    const persons =
      Number.isFinite(personsRaw) && personsRaw >= 1 ? Math.min(Math.round(personsRaw), 20) : 1;

    // Until the frontend auth context is wired, clients may send placeholder
    // user ids (e.g. 'dummy_user_id'). Store a real uuid or null so the
    // bookings.user_id uuid column always receives a valid value.
    const safeUserId =
      typeof user_id === 'string' && UUID_REGEX.test(user_id) ? user_id : null;

    // 1. Fetch Gear details
    const { data: gear, error: gearError } = await this.supabase
      .from('gear')
      .select('*')
      .eq('id', gear_id)
      .single();

    if (gearError) throw gearError;
    if (!gear) throw new BadRequestException('Gear not found');

    // 2. Check availability
    const { data: existingBookings, error: bookingsError } = await this.supabase
      .from('bookings')
      .select('id')
      .eq('gear_id', gear_id)
      .eq('status', 'confirmed')
      .lt('start_date', end_date)
      .gt('end_date', start_date);

    if (bookingsError) throw bookingsError;
    if (existingBookings && existingBookings.length > 0) {
      throw new BadRequestException('Gear is already booked for these dates');
    }

    // 3. Calculate Duration
    const startTime = new Date(start_date).getTime();
    const endTime = new Date(end_date).getTime();
    const durationMs = endTime - startTime;

    if (durationMs <= 0) throw new BadRequestException('End date must be after start date');
    const durationHours = durationMs / (1000 * 60 * 60);

    // 4. Calculate Price using PricingService
    const pricingResult = await this.pricingService.calculatePrice(
      gear_id,
      durationHours,
      logistics_type || 'standard',
      campaign_id,
      listing_type || gear.listing_type,
      persons,
    );

    const totalPrice = pricingResult.total;
    const deliveryFee = pricingResult.breakdown.delivery_fee;

    // 5. Create Booking Record in DB
    const { data: booking, error: bookingError } = await this.supabase
      .from('bookings')
      .insert([
        {
          gear_id,
          user_id: safeUserId,
          start_date,
          end_date,
          total_price: totalPrice,
          status: 'pending',
          delivery_fee: deliveryFee,
          is_large_item: gear.is_large_item,
          requires_trailer: bookingData.requires_trailer || false,
          logistics_type: logistics_type || 'standard',
          metadata: JSON.stringify({
            duration_hours: durationHours,
            condition_applied: gear.condition,
            delivery_fee_applied: deliveryFee,
            campaign_applied: !!campaign_id,
            persons,
          }),
        },
      ])
      .select()
      .single();

    if (bookingError) throw bookingError;

    // 6. Create Stripe Payment Intent (amount is sent in cents)
    const paymentIntent = await this.stripeService.createPaymentIntent(
      Math.round(totalPrice * 100),
      'usd',
      {
        booking_id: booking.id,
        user_id: safeUserId,
        gear_id,
        delivery_fee: String(deliveryFee),
      },
    );

    // Update booking with Stripe ID
    const { error: updateError } = await this.supabase
      .from('bookings')
      .update({ stripe_payment_intent_id: paymentIntent.id })
      .eq('id', booking.id);

    if (updateError) throw updateError;

    // 7. Handle Logistics for large items
    if (gear.is_large_item) {
      await this.logisticsService.createDeliveryRequest(booking.id);
    }

    return {
      ...booking,
      client_secret: paymentIntent.client_secret,
    };
  }
}

