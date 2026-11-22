import { IsString, IsNumber, IsOptional, IsEnum, IsArray, Min, Max, Validate } from 'class-validator';
import { IsDateRangeValidator } from '../validators/is-date-range.validator';

export class UpdateCampaignDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['free_trial', 'discount', 'seasonal'])
  @IsOptional()
  campaign_type?: string;

  @IsNumber()
  @IsOptional()
  discount_percentage?: number;

  @IsNumber()
  @IsOptional()
  free_duration_hours?: number;

  @IsString()
  @IsOptional()
  start_date?: string;

  @IsString()
  @IsOptional()
  end_date?: string;

  @IsEnum(['draft', 'active', 'completed', 'paused'])
  @IsOptional()
  status?: string;

  @IsArray()
  @IsOptional()
  gearIds?: string[];
}
