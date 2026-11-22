import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { CampaignsService } from '../campaigns/campaigns.service';

@Injectable()
export class ManufacturerPortalService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly campaignsService: CampaignsService,
  ) {}

  private getSupabase() {
    return this.supabaseService.getSupabase();
  }

  async getFleetOverview(manufacturerId: string) {
    const supabase = this.getSupabase();

    // Fetch the status of every gear unit owned by this manufacturer and
    // aggregate counts locally (PostgREST group-by is not exposed via .group()).
    const { data: rows, error: statsError } = await supabase
      .from('gear')
      .select('status')
      .eq('manufacturer_id', manufacturerId);

    if (statsError) throw statsError;

    const allRows = (rows || []) as { status?: string }[];
    const total_count = allRows.length;
    const active_rentals_count = allRows.filter((r) => r.status === 'rented').length;
    const maintenance_count = allRows.filter((r) => r.status === 'maintenance').length;

    // Fetch recent batches for the manufacturer
    const { data: batches, error: batchesError } = await supabase
      .from('inventory_batches')
      .select('*')
      .eq('manufacturer_id', manufacturerId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (batchesError) throw batchesError;

    return {
      total_count,
      active_rentals_count,
      maintenance_count,
      recent_batches: batches || []
    };
  }

  async getInventory(manufacturerId: string) {
    const supabase = this.getSupabase();

    const { data: gear, error: gearError } = await supabase
      .from('gear')
      .select(`
        id,
        name,
        model,
        condition,
        status
      `)
      .eq('manufacturer_id', manufacturerId);

    if (gearError) throw gearError;

    return gear;
  }

  async addFleetUnit(manufacturerId: string, unitData: any) {
    const supabase = this.getSupabase();

    const { data: unit, error } = await supabase
      .from('gear')
      .insert({
        ...unitData,
        manufacturer_id: manufacturerId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return unit;
  }

  async createCampaign(manufacturerId: string, data: any) {
    // The campaigns service already handles manufacturer_id validation and ownership
    return await this.campaignsService.createCampaign({
      ...data,
      manufacturer_id: manufacturerId,
    });
  }
}

