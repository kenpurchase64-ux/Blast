import { IsString, IsNumber, IsOptional, IsEnum, IsArray, Min, Max, Validate } from 'class-validator';
import { IsDateRangeValidator } from '../validators/is-date-range.validator';

export class CreateCampaignDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['free_trial', 'discount', 'seasonal'])
  @IsOptional()
  campaign_type?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  discount_percentage?: number;

  @IsNumber()
  @IsOptional()
  free_duration_hours?: number;

  @IsString()
  @IsOptional()
  @Validate(IsDateRangeValidator)
  start_date?: string;

  @IsString()
  @IsOptional()
  @Validate(IsDateRangeValidator)
  end_date?: string;

  @IsEnum(['draft', 'active', 'completed', 'paused'])
  @IsOptional()
  status?: string;

  @IsArray()
  @IsOptional()
  gearIds?: string[];
}
