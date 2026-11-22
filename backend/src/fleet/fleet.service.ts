import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';

@Injectable()
export class FleetService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private getSupabase() {
    return this.supabaseService.getSupabase();
  }

  async getFleetStats(manufacturerId: string) {
    const { data, error } = await this.getSupabase()
      .from('fleet_items')
      .select(`
        current_status
      `)
      .eq('manufacturer_id', manufacturerId);

    if (error) throw error;

    const stats = data.reduce((acc, item) => {
      acc[item.current_status] = (acc[item.current_status] || 0) + 1;
      return acc;
    }, {});

    return {
      total_items: data.length,
      stats,
    };
  }

  async getFleetItems(manufacturerId: string, status?: string) {
    let query = this.getSupabase()
      .from('fleet_items')
      .select(`
        id,
        current_status,
        last_maintenance_date,
        gear:gear (
          id,
          name,
          model,
          description,
          condition,
          image_url
        )
      `)
      .eq('manufacturer_id', manufacturerId);

    if (status) {
      query = query.eq('current_status', status);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data;
  }

  async updateFleetItemStatus(manufacturerId: string, fleetItemId: string, status: string) {
    const { error } = await this.getSupabase()
      .from('fleet_items')
      .update({ current_status: status })
      .eq('id', fleetItemId)
      .eq('manufacturer_id', manufacturerId);

    if (error) throw error;

    return { success: true };
  }
}
