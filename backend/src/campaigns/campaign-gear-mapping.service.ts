import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { SupabaseService } from '../database/supabase.service';

@Injectable()
export class CampaignGearMappingService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get supabase() {
    return this.supabaseService.getSupabase();
  }

  async addGearToCampaign(manufacturerId: string, campaignId: string, gearId: string) {
    // Verify campaign ownership
    const { data: campaign, error: campaignError } = await this.supabase
      .from('campaigns')
      .select('id')
      .eq('id', campaignId)
      .eq('manufacturer_id', manufacturerId)
      .single();

    if (campaignError || !campaign) {
      throw new NotFoundException(`Campaign with ID ${campaignId} not found for manufacturer ${manufacturerId}`);
    }

    // Add gear mapping
    const { error: mappingError } = await this.supabase
      .from('campaign_gear_mapping')
      .insert({
        campaign_id: campaignId,
        gear_id: gearId,
      });

    if (mappingError) throw mappingError;

    return { success: true };
  }

  async removeGearFromCampaign(manufacturerId: string, campaignId: string, gearId: string) {
    // Verify campaign ownership
    const { data: campaign, error: campaignError } = await this.supabase
      .from('campaigns')
      .select('id')
      .eq('id', campaignId)
      .eq('manufacturer_id', manufacturerId)
      .single();

    if (campaignError || !campaign) {
      throw new NotFoundException(`Campaign with ID ${campaignId} not found for manufacturer ${manufacturerId}`);
    }

    // Remove gear mapping
    const { error: mappingError } = await this.supabase
      .from('campaign_gear_mapping')
      .delete()
      .eq('campaign_id', campaignId)
      .eq('gear_id', gearId);

    if (mappingError) throw mappingError;

    return { success: true };
  }

  async getGearForCampaign(manufacturerId: string, campaignId: string) {
    // Verify campaign ownership
    const { data: campaign, error: campaignError } = await this.supabase
      .from('campaigns')
      .select('id')
      .eq('id', campaignId)
      .eq('manufacturer_id', manufacturerId)
      .single();

    if (campaignError || !campaign) {
      throw new NotFoundException(`Campaign with ID ${campaignId} not found for manufacturer ${manufacturerId}`);
    }

    // Fetch gear mappings with gear details
    const { data, error } = await this.supabase
      .from('campaign_gear_mapping')
      .select(`
        gear_id,
        gear:gear(*)
      `)
      .eq('campaign_id', campaignId);

    if (error) throw error;

    return data.map((item: any) => ({
      id: item.gear_id,
      name: item.gear?.name,
      image_url: item.gear?.image_url,
    }));
  }
}
