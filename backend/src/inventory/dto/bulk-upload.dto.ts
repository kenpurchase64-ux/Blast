import { IsArray, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString } from 'class-validator';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class GearItemDto {
  // The app's bulk-upload screen sends minimal rows: name, model, condition.
  // Everything else is optional and falls back to column defaults.
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  model?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  provider_type?: 'host' | 'manufacturer' | 'delivery';

  @IsString()
  @IsOptional()
  condition?: 'new' | 'used' | 'well_used';

  @IsString()
  @IsOptional()
  listing_type?: 'standard' | 'try_out' | 'lease';

  @IsNumber()
  @IsOptional()
  price_per_hour?: number;

  @IsString()
  @IsOptional()
  is_large_item?: string; // "true" or "false" from JSON

  @IsString()
  @IsOptional()
  requires_trailer?: string;

  @IsArray()
  @IsOptional()
  image_urls?: string[];
}

export class BulkUploadDto {
  @IsString()
  batch_name: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GearItemDto)
  items: GearItemDto[];
}
