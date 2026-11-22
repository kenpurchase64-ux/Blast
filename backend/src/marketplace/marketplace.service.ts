import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { PricingService } from '../pricing/pricing.service';
import { CampaignsService } from '../campaigns/campaigns.service';

@Injectable()
export class MarketplaceService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly pricingService: PricingService,
    private readonly campaignsService: CampaignsService,
  ) {}

  private get supabase() {
    return this.supabaseService.getSupabase();
  }

  /**
   * Fetches gear items for the marketplace with filtering, pagination, and sorting.
   * Also includes campaign information and calculated pricing.
   */
  async getMarketplaceGear(filters: {
    category?: string;
    search?: string;
    providerType?: string;
    listingType?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
  }) {
    let query = this.supabase
      .from('gear')
      .select(`
        *,
        campaign_gear_mapping(
          campaign_id,
          campaigns(
            id,
            discount_percentage,
            free_duration_hours,
            name
          )
        )
      `);

    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    if (filters.providerType) {
      query = query.eq('provider_type', filters.providerType);
    }

    if (filters.listingType) {
      query = query.eq('listing_type', filters.listingType);
    }

    if (filters.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }

    // Sorting
    if (filters.sortBy === 'price_low') {
      query = query.order('price_per_hour', { ascending: true });
    } else if (filters.sortBy === 'price_high') {
      query = query.order('price_per_hour', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query
      .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 20) - 1);

    if (error) throw error;

    // Enrich data with pricing and campaign info
    const enrichedData = await Promise.all(
      data.map(async (item: any) => {
        const mapping = item.campaign_gear_mapping?.[0];
        const campaign = mapping?.campaigns;

        // Calculate a default price (e.g., for 1 hour)
        const pricing = await this.pricingService.calculatePrice(
          item.id,
          1,
          'standard',
          campaign?.id,
          item.listing_type || 'rental',
        );

        return {
          ...item,
          // Flatten the campaign mapping for easier frontend consumption
          campaign_info: campaign ? {
            id: campaign.id,
            name: campaign.name,
            discount_percentage: campaign.discount_percentage,
            free_duration_hours: campaign.free_duration_hours,
          } : null,
          is_campaign_item: !!campaign,
          display_price: pricing.total,
          price_breakdown: pricing.breakdown,
        };
      }),
    );

    return enrichedData;
  }

  /**
   * Counts marketplace gear matching the filters (for list headers/pagination).
   * Uses the same filter set as getMarketplaceGear but no pagination.
   */
  async countMarketplaceGear(filters: {
    category?: string;
    search?: string;
    providerType?: string;
    listingType?: string;
  }) {
    let query = this.supabase
      .from('gear')
      .select('*', { count: 'exact', head: true });

    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    if (filters.providerType) {
      query = query.eq('provider_type', filters.providerType);
    }
    if (filters.listingType) {
      query = query.eq('listing_type', filters.listingType);
    }
    if (filters.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }

    const { count, error } = await query;
    if (error) throw error;
    return { total: count ?? 0 };
  }

  /**
   * Lightweight price estimate used by the app's booking screen before a
   * booking is actually created.
   */
  async getPricePreview(
    gearId: string,
    durationHours: number,
    logisticsType: string,
    listingType?: string,
  ) {
    return this.pricingService.calculatePrice(
      gearId,
      durationHours,
      logisticsType || 'standard',
      undefined,
      listingType || 'rental',
    );
  }
}

