import { IsArray, IsNumber, IsObject, IsString } from 'class-validator';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class GearItemDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  provider_type: 'host' | 'manufacturer' | 'delivery';

  @IsString()
  condition: 'new' | 'used' | 'well_used';

  @IsString()
  listing_type: 'standard' | 'try_out' | 'lease';

  @IsNumber()
  price_per_hour: number;

  @IsString()
  is_large_item?: string; // "true" or "false" from JSON

  @IsString()
  requires_trailer?: string;

  @IsArray()
  image_urls: string[];
}

export class BulkUploadDto {
  @IsString()
  batch_name: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GearItemDto)
  items: GearItemDto[];
}
