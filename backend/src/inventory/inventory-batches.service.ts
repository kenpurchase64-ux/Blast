import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { StorageService } from '../storage/storage.service';
import { BulkUploadDto } from './dto/bulk-upload.dto';
import { InventoryBatchDto } from './dto/inventory-batch.dto';

@Injectable()
export class InventoryBatchesService {
  constructor(
    private supabaseService: SupabaseService,
    private storageService: StorageService,
  ) {}

  private getSupabase() {
    return this.supabaseService.getSupabase();
  }

  async createBatch(data: InventoryBatchDto) {
    const { data: batch, error } = await this.getSupabase()
      .from('inventory_batches')
      .insert([{
        batch_name: data.batch_name,
        manufacturer_id: data.manufacturer_id,
        total_items: data.total_items,
        status: data.status || 'pending'
      }])
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    return batch;
  }

  async getBatchById(id: string) {
    const { data, error } = await this.getSupabase()
      .from('inventory_batches')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async getBatchesByManufacturer(manufacturerId: string) {
    const { data, error } = await this.getSupabase()
      .from('inventory_batches')
      .select('*')
      .eq('manufacturer_id', manufacturerId);

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async updateBatch(id: string, data: Partial<InventoryBatchDto>) {
    const { error } = await this.getSupabase()
      .from('inventory_batches')
      .update(data)
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { success: true };
  }

  async deleteBatch(id: string) {
    const { error } = await this.getSupabase()
      .from('inventory_batches')
      .delete()
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { success: true };
  }

  async bulkUploadGear(batchName: string, items: any[], manufacturerId: string) {
    // 1. Create the batch
    const batch = await this.createBatch({
      batch_name: batchName,
      manufacturer_id: manufacturerId,
      total_items: items.length,
      status: 'pending'
    });

    try {
      // 2. Insert items into gear table
      const chunkSize = 10;
      for (let i = 0; i < items.length; i += chunkSize) {
        const chunk = items.slice(i, i + chunkSize);
        
        const processedItems = chunk.map((item) => ({
          ...item,
          image_urls: item.image_urls, // Use the array of URLs from the DTO
          manufacturer_id: manufacturerId,
        }));

        const { error } = await this.getSupabase()
          .from('gear')
          .insert(processedItems);

        if (error) throw new Error(`Error inserting chunk starting at ${i}: ${error.message}`);
      }

      // 3. Update batch status
      const { error } = await this.getSupabase()
        .from('inventory_batches')
        .update({ status: 'completed' })
        .eq('id', batch.id);

      if (error) throw new Error(`Error updating batch status: ${error.message}`);

      return batch;
    } catch (error) {
      // Update batch status to failed
      await this.getSupabase()
        .from('inventory_batches')
        .update({ status: 'failed' })
        .eq('id', batch.id);
      
      throw new InternalServerErrorException(error.message);
    }
  }
}