import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';

@Injectable()
export class CampaignsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get supabase() {
    return this.supabaseService.getSupabase();
  }

  async createCampaign(data: any) {
    const { manufacturer_id, gearIds, status, ...campaignData } = data;
    
    if (!manufacturer_id) throw new Error('manufacturer_id is required');

    // Validate gear ownership
    if (gearIds && Array.isArray(gearIds) && gearIds.length > 0) {
      const { data: ownedGear, error: gearError } = await this.supabase
        .from('gear')
        .select('id')
        .in('id', gearIds)
        .eq('manufacturer_id', manufacturer_id);

      if (gearError) throw gearError;
      
      if (!ownedGear || ownedGear.length !== gearIds.length) {
        throw new Error('One or more provided gearIds do not belong to this manufacturer');
      }
    }

    // Prepare data for RPC
    const campaignDataToInsert = {
      ...campaignData,
      manufacturer_id,
      status,
      is_active: status === 'active',
    };

    // Call RPC for atomic creation of campaign and mappings
    const { data: campaign, error: rpcError } = await this.supabase.rpc('create_campaign_with_mappings', {
      campaign_data: campaignDataToInsert,
      gear_ids: gearIds,
    });

    if (rpcError) throw rpcError;

    return campaign;
  }

  async countCampaigns(manufacturerId: string) {
    const { count, error } = await this.supabase
      .from('campaigns')
      .select('*', { count: 'exact', head: true })
      .eq('manufacturer_id', manufacturerId);

    if (error) throw error;
    return count;
  }

  async activeCampaignCount(manufacturerId: string) {
    const { count, error } = await this.supabase
      .from('campaigns')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('manufacturer_id', manufacturerId);

    if (error) throw error;
    return count;
  }

  async listCampaigns(
    manufacturerId: string,
    options: { limit?: number; offset?: number; filters?: any } = {},
  ) {
    const limit = options.limit ?? 10;
    const offset = options.offset ?? 0;
    const filters = options.filters ?? {};

    let query = this.supabase
      .from('campaigns')
      .select('*')
      .eq('manufacturer_id', manufacturerId);

    if (filters.name) {
      query = query.ilike('name', `%${filters.name}%`);
    }

    if (filters.description) {
      query = query.ilike('description', `%${filters.description}%`);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.campaign_type) {
      query = query.eq('campaign_type', filters.campaign_type);
    }

    if (filters.startDate) {
      query = query.gte('start_date', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('end_date', filters.endDate);
    }

    if (filters.discount_percentage !== undefined) {
      query = query.eq('discount_percentage', filters.discount_percentage);
    }

    if (filters.free_duration_hours !== undefined) {
      query = query.eq('free_duration_hours', filters.free_duration_hours);
    }

    const { data, error } = await query.range(offset, offset + limit - 1);

    if (error) throw error;
    return data;
  }

  async getActiveCampaigns(manufacturerId: string) {
    const { data, error } = await this.supabase
      .from('campaigns')
      .select('*')
      .eq('is_active', true)
      .eq('manufacturer_id', manufacturerId);

    if (error) throw error;
    return data;
  }

  async getCampaignById(id: string, manufacturerId?: string) {
    let query = this.supabase
      .from('campaigns')
      .select('*')
      .eq('id', id);

    if (manufacturerId) {
      query = query.eq('manufacturer_id', manufacturerId);
    }

    const { data, error } = await query.single();

    if (error) throw error;
    if (!data) throw new Error('Campaign not found');
    return data;
  }

  async updateCampaign(id: string, data: any, manufacturerId: string) {
    // Validate gear ownership if gearIds are provided
    if (data.gearIds && Array.isArray(data.gearIds)) {
      const { data: ownedGear, error: gearError } = await this.supabase
        .from('gear')
        .select('id')
        .in('id', data.gearIds)
        .eq('manufacturer_id', manufacturerId);

      if (gearError) throw gearError;
      if (!ownedGear || ownedGear.length !== data.gearIds.length) {
        throw new Error('One or more provided gearIds do not belong to this manufacturer');
      }
    }

    // Update campaign details
    const { data: updatedCampaign, error: updateError } = await this.supabase
      .from('campaigns')
      .update(data)
      .eq('id', id)
      .eq('manufacturer_id', manufacturerId)
      .select()
      .single();

    if (updateError) throw updateError;

    // If gearIds are provided, update the mappings
    if (data.gearIds && Array.isArray(data.gearIds)) {
      // Remove old mappings for this campaign
      await this.supabase
        .from('campaign_gear_mapping')
        .delete()
        .eq('campaign_id', id);

      // Insert new mappings
      const mappings = data.gearIds.map((gearId: string) => ({
        campaign_id: id,
        gear_id: gearId,
      }));

      const { error: mappingUpdateError } = await this.supabase
        .from('campaign_gear_mapping')
        .insert(mappings);

      if (mappingUpdateError) throw mappingUpdateError;
    }

    return updatedCampaign;
  }

  async deleteCampaign(id: string, manufacturerId: string) {
    const { error: deleteError } = await this.supabase
      .from('campaigns')
      .delete()
      .eq('id', id)
      .eq('manufacturer_id', manufacturerId);

    if (deleteError) throw deleteError;

    // Also delete mappings
    const { error: mappingDeleteError } = await this.supabase
      .from('campaign_gear_mapping')
      .delete()
      .eq('campaign_id', id);

    if (mappingDeleteError) throw mappingDeleteError;

    return { success: true };
  }

  /**
   * Retrieves the active campaign for a specific gear item.
   * Returns null if no active campaign is found.
   */
  async getActiveCampaignForGear(gearId: string) {
    const { data, error } = await this.supabase
      .from('campaign_gear_mapping')
      .select(`
        campaign_id,
        campaigns!inner(*)
      `)
      .eq('gear_id', gearId)
      .eq('campaigns.is_active', true)
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return (data as any).campaigns;
  }
}
