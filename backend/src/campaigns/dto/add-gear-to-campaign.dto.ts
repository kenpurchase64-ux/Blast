import { IsString, IsNotEmpty } from 'class-validator';

export class AddGearToCampaignDto {
  @IsString()
  @IsNotEmpty()
  gear_id: string;
}
