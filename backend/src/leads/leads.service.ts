import { Injectable } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { SupabaseService } from '../database/supabase.service';

@Injectable()
export class LeadsService {
  constructor(private readonly supabase: SupabaseService) {}

  private get client() {
    return this.supabase.getSupabase();
  }

  async createLead(data: any) {
    const { data: lead, error } = await this.client.from('leads').insert([data]).select().single();
    if (error) throw error;
    return lead;
  }

  async getLeads() {
    const { data, error } = await this.client.from('leads').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async getLeadById(id: string) {
    const { data, error } = await this.client.from('leads').select().eq('id', id).single();
    if (error) throw error;
    return data;
  }
}

