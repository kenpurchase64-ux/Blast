import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../../database/supabase.service';
import { ManufacturerContractDto } from '../dto/manufacturer-contract.dto';

@Injectable()
export class ContractsService {
  constructor(private supabaseService: SupabaseService) {}

  private getSupabase() {
    return this.supabaseService.getSupabase();
  }

  async createContract(data: ManufacturerContractDto) {
    const { data: contract, error } = await this.getSupabase()
      .from('manufacturer_contracts')
      .insert([{
        contract_type: data.contract_type,
        description: data.description,
        start_date: data.start_date,
        end_date: data.end_date,
        status: data.status,
        terms: data.terms,
        manufacturer_id: data.manufacturer_id,
      }])
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    return contract;
  }

  async getContractsByManufacturer(manufacturerId: string) {
    const { data, error } = await this.getSupabase()
      .from('manufacturer_contracts')
      .select('*')
      .eq('manufacturer_id', manufacturerId);

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async getContractById(id: string) {
    const { data, error } = await this.getSupabase()
      .from('manufacturer_contracts')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async updateContract(id: string, data: Partial<ManufacturerContractDto>) {
    const { error } = await this.getSupabase()
      .from('manufacturer_contracts')
      .update(data)
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { success: true };
  }

  async deleteContract(id: string) {
    const { error } = await this.getSupabase()
      .from('manufacturer_contracts')
      .delete()
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { success: true };
  }
}