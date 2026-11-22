import { Controller, Patch, Delete, Post, Body, Param, Get } from '@nestjs/common';
import { CampaignGearMappingService } from './campaign-gear-mapping.service';
import { AddGearToCampaignDto } from './dto/add-gear-to-campaign.dto';
import { RemoveGearFromCampaignDto } from './dto/remove-gear-from-campaign.dto';

@Controller('campaigns/:manufacturerId/:campaignId')
export class CampaignGearMappingController {
  constructor(private readonly campaignGearMappingService: CampaignGearMappingService) {}

  @Post('gear')
  async addGear(
    @Param('manufacturerId') manufacturerId: string,
    @Param('campaignId') campaignId: string,
    @Body() addGearDto: AddGearToCampaignDto,
  ) {
    return this.campaignGearMappingService.addGearToCampaign(manufacturerId, campaignId, addGearDto.gear_id);
  }

  @Delete('gear/:gearId')
  async removeGear(
    @Param('manufacturerId') manufacturerId: string,
    @Param('campaignId') campaignId: string,
    @Param('gearId') gearId: string,
  ) {
    return this.campaignGearMappingService.removeGearFromCampaign(manufacturerId, campaignId, gearId);
  }

  @Get('gear')
  async getGear(
    @Param('manufacturerId') manufacturerId: string,
    @Param('campaignId') campaignId: string,
  ) {
    return await this.campaignGearMappingService.getGearForCampaign(manufacturerId, campaignId);
  }
}
