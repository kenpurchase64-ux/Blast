import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { parseOptionalInt, parseOptionalFloat } from '../common/parse-optional';

@Controller('manufacturer/portal/campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post(':manufacturerId')
  async create(@Param('manufacturerId') manufacturerId: string, @Body() data: CreateCampaignDto) {
    return await this.campaignsService.createCampaign({ ...data, manufacturer_id: manufacturerId });
  }

  @Get('active/:manufacturerId')
  async getActive(@Param('manufacturerId') manufacturerId: string) {
    return await this.campaignsService.getActiveCampaigns(manufacturerId);
  }

  @Get(':manufacturerId/count')
  async count(@Param('manufacturerId') manufacturerId: string) {
    return await this.campaignsService.countCampaigns(manufacturerId);
  }

  @Get(':manufacturerId/active-count')
  async activeCount(@Param('manufacturerId') manufacturerId: string) {
    return await this.campaignsService.activeCampaignCount(manufacturerId);
  }

  @Get(':manufacturerId/:id')
  async findOne(@Param('manufacturerId') manufacturerId: string, @Param('id') id: string) {
    return await this.campaignsService.getCampaignById(id, manufacturerId);
  }

  @Patch(':manufacturerId/:id')
  async update(
    @Param('manufacturerId') manufacturerId: string,
    @Param('id') id: string,
    @Body() data: UpdateCampaignDto,
  ) {
    return await this.campaignsService.updateCampaign(id, data, manufacturerId);
  }

  @Delete(':manufacturerId/:id')
  async remove(@Param('manufacturerId') manufacturerId: string, @Param('id') id: string) {
    return await this.campaignsService.deleteCampaign(id, manufacturerId);
  }

  @Get(':manufacturerId')
  async list(
    @Param('manufacturerId') manufacturerId: string,
    @Query('limit') limitRaw?: string,
    @Query('offset') offsetRaw?: string,
    @Query('status') status?: string,
    @Query('campaign_type') campaign_type?: string,
    @Query('name') name?: string,
    @Query('description') description?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('discount_percentage') discountRaw?: string,
    @Query('free_duration_hours') freeRaw?: string,
  ) {
    return await this.campaignsService.listCampaigns(manufacturerId, {
      limit: parseOptionalInt(limitRaw) ?? 10,
      offset: parseOptionalInt(offsetRaw) ?? 0,
      filters: {
        status,
        campaign_type,
        name,
        description,
        startDate,
        endDate,
        discount_percentage: parseOptionalFloat(discountRaw),
        free_duration_hours: parseOptionalFloat(freeRaw),
      },
    });
  }
}
