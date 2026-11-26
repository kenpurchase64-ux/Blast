import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { CampaignsService } from '../campaigns/campaigns.service';

@Injectable()
export class PricingService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly campaignsService: CampaignsService,
  ) {}

  private get client() {
    return this.supabaseService.getSupabase();
  }

  /**
   * Calculates the total price for a booking based on gear condition, 
   * listing type, duration, logistics, and active campaigns.
   */
  async calculatePrice(
    gearId: string,
    durationHours: number,
    logisticsType: string,
    campaignId?: string,
    listingType: string = 'rental',
    persons: number = 1,
  ) {
    // 1. Fetch Gear Data
    const { data: gear, error: gearError } = await this.client
      .from('gear')
      .select('*')
      .eq('id', gearId)
      .single();

    if (gearError) throw gearError;
    if (!gear) throw new Error('Gear not found');

    // 2. Determine Campaign first so we can use its free_duration_hours
    let activeCampaign = null;
    let appliedCampaignId = campaignId;

    if (!appliedCampaignId) {
      const campaignData = await this.campaignsService.getActiveCampaignForGear(gearId);
      if (campaignData) {
        activeCampaign = campaignData;
      }
    } else {
      activeCampaign = await this.campaignsService.getCampaignById(appliedCampaignId);
    }

    // 3. Determine Free Window and Billable Duration
    let freeWindow = 0;
    if (listingType === 'try_out') {
      freeWindow = Math.max(freeWindow, 2);
    }

    if (activeCampaign && activeCampaign.free_duration_hours > 0) {
      freeWindow = Math.max(freeWindow, activeCampaign.free_duration_hours);
    }

    const billableHours = Math.max(0, durationHours - freeWindow);

    // 4. Calculate Base Subtotal based on Listing Type and Billable Duration
    let baseSubtotal = 0;

    if (listingType === 'try_out') {
      const tryOutPrice = gear.try_out_price || 0;
      baseSubtotal = tryOutPrice * billableHours;
    } else {
      if (billableHours > 0 && billableHours < 24) {
        baseSubtotal = (gear.price_per_hour || 0) * billableHours;
      } else if (billableHours >= 24 && billableHours < 168) {
        baseSubtotal = (gear.price_per_day || 0) * (billableHours / 24);
      } else if (billableHours >= 168 && billableHours < 730) {
        baseSubtotal = (gear.price_per_week || 0) * (billableHours / 168);
      } else if (billableHours >= 730) {
        baseSubtotal = (gear.price_per_month || 0) * (billableHours / 730);
      }
    }

    // 5. Apply Condition Multiplier
    let conditionMultiplier = 1.0;
    if (gear.condition === 'used') conditionMultiplier = 0.8;
    if (gear.condition === 'well_used') conditionMultiplier = 0.6;
    
    let discountedSubtotal = baseSubtotal * conditionMultiplier;

    // 5b. Apply group size — per-person pricing for excursions, guided hikes,
    // instruction and other services; delivery stays per booking.
    const personsAdjusted = discountedSubtotal * persons;

    // 6. Apply Campaign Discount
    let finalSubtotal = personsAdjusted;
    let discountAmount = 0;
    if (activeCampaign) {
      const discountPercent = activeCampaign.discount_percentage || 0;
      discountAmount = personsAdjusted * (discountPercent / 100);
      finalSubtotal = personsAdjusted - discountAmount;
    }

    // 7. Calculate Logistics Fee
    const logisticsFees = {
      standard: 10,
      utility_vehicle: 50,
      premium_courier: 30,
      heavy_haul: 100,
    };
    const deliveryFee = logisticsFees[logisticsType] || 0;

    const total = finalSubtotal + deliveryFee;

    return {
      total: Math.round(total * 100) / 100,
      breakdown: {
        base_subtotal: Math.round(personsAdjusted * 100) / 100,
        discount_amount: Math.round(discountAmount * 100) / 100,
        delivery_fee: deliveryFee,
        campaign_applied: !!activeCampaign,
        free_hours_applied: freeWindow,
        persons,
      },
    };
  }
}
