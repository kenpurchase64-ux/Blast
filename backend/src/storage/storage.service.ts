import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';
import { InternalServerErrorException } from '@nestjs/common';

@Injectable()
export class StorageService {
  constructor(private supabaseService: SupabaseService) {}

  private getSupabase() {
    return this.supabaseService.getSupabase();
  }

  async uploadImage(file: Buffer, fileName: string, contentType: string = 'image/jpeg'): Promise<string> {
    const bucket = 'equipment_images';
    const { data, error } = await this.getSupabase()
      .storage
      .from(bucket)
      .upload(`public/${fileName}`, file, {
        contentType,
        upsert: true,
      });

    if (error) {
      // Log the storage error so upload failures are visible in server logs.
      console.error('[storage] upload failed:', error);
      throw new InternalServerErrorException(error.message);
    }

    // Return the public URL for the uploaded file
    return this.getSupabase()
      .storage
      .from(bucket)
      .getPublicUrl(`public/${fileName}`).data.publicUrl;
  }

  async deleteImage(path: string): Promise<void> {
    const bucket = 'equipment_images';
    const { error } = await this.getSupabase()
      .storage
      .from(bucket)
      .remove([path]);

    if (error) throw new InternalServerErrorException(error.message);
  }
}