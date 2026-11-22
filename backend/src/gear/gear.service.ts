import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class GearService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get supabase() {
    return this.supabaseService.getSupabase();
  }

  async findAll() {
    const { data, error } = await this.supabase
      .from('gear')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  }

  async searchGear(filters: { 
    category?: string; 
    location?: { lat: number; lng: number }; 
    radius?: number; 
    providerType?: string;
    isAvailable?: boolean;
  }) {
    // If we have location and radius, we use the RPC which handles multiple filters
    if (filters.location && filters.radius) {
      const { data, error } = await this.supabase.rpc('filter_gear_by_location', {
        lat: filters.location.lat,
        lng: filters.location.lng,
        radius: filters.radius,
        category: filters.category || null,
        provider_type: filters.providerType || null,
      });

      if (error) throw error;
      return data;
    }

    // Otherwise, we build a standard query for non-GPS searches
    let query = this.supabase.from('gear').select('*');

    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    if (filters.providerType) {
      query = query.eq('provider_type', filters.providerType);
    }
    if (filters.isAvailable !== undefined) {
      query = query.eq('is_available', filters.isAvailable);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async findOne(id: string) {
    const { data, error } = await this.supabase
      .from('gear')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async create(gearData: any) {
    // Validation for provider types
    const validProviderTypes = ['host', 'manufacturer'];
    if (gearData.provider_type && !validProviderTypes.includes(gearData.provider_type)) {
      throw new BadRequestException(`Invalid provider_type. Must be one of: ${validProviderTypes.join(', ')}`);
    }

    // Validation for listing types (specific to manufacturers)
    if (gearData.provider_type === 'manufacturer') {
      const validListingTypes = ['standard', 'try_out', 'lease'];
      if (gearData.listing_type && !validListingTypes.includes(gearData.listing_type)) {
        throw new BadRequestException(`Invalid listing_type for manufacturers. Must be one of: ${validListingTypes.join(', ')}`);
      }
    }

    // Validation for condition
    const validConditions = ['new', 'used', 'well_used'];
    if (gearData.condition && !validConditions.includes(gearData.condition)) {
      throw new BadRequestException(`Invalid condition. Must be one of: ${validConditions.join(', ')}`);
    }

    const { data, error } = await this.supabase
      .from('gear')
      .insert([gearData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, gearData: any) {
    // Re-validate on update
    if (gearData.provider_type) {
      const validProviderTypes = ['host', 'manufacturer'];
      if (!validProviderTypes.includes(gearData.provider_type)) {
        throw new BadRequestException(`Invalid provider_type. Must be one of: ${validProviderTypes.join(', ')}`);
      }
    }

    if (gearData.provider_type === 'manufacturer' && gearData.listing_type) {
      const validListingTypes = ['standard', 'try_out', 'lease'];
      if (!validListingTypes.includes(gearData.listing_type)) {
        throw new BadRequestException(`Invalid listing_type for manufacturers. Must be one of: ${validListingTypes.join(', ')}`);
      }
    }

    // Re-validate condition
    const validConditions = ['new', 'used', 'well_used'];
    if (gearData.condition && !validConditions.includes(gearData.condition)) {
      throw new BadRequestException(`Invalid condition. Must be one of: ${validConditions.join(', ')}`);
    }

    const { data, error } = await this.supabase
      .from('gear')
      .update(gearData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string) {
    const { error } = await this.supabase
      .from('gear')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true };
  }
}
