import { IsString, IsNotEmpty } from 'class-validator';

export class RemoveGearFromCampaignDto {
  @IsString()
  @IsNotEmpty()
  gear_id: string;
}
