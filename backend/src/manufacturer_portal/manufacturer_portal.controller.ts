import { Controller, Get, Param, Post, Body, UseGuards } from '@nestjs/common';
import { ManufacturerPortalService } from './manufacturer_portal.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('manufacturer/portal')
@Roles('manufacturer')
@UseGuards(RolesGuard)
export class ManufacturerPortalController {
  constructor(private readonly manufacturerPortalService: ManufacturerPortalService) {}

  @Get('fleet-overview/:manufacturerId')
  async getFleetOverview(@Param('manufacturerId') manufacturerId: string) {
    return await this.manufacturerPortalService.getFleetOverview(manufacturerId);
  }

  @Get('inventory/:manufacturerId')
  async getInventory(@Param('manufacturerId') manufacturerId: string) {
    return await this.manufacturerPortalService.getInventory(manufacturerId);
  }

  @Post('fleet-unit/:manufacturerId')
  async addFleetUnit(
    @Param('manufacturerId') manufacturerId: string,
    @Body() data: any,
  ) {
    return await this.manufacturerPortalService.addFleetUnit(manufacturerId, data);
  }

  @Post('campaign/:manufacturerId')
  async createCampaign(
    @Param('manufacturerId') manufacturerId: string,
    @Body() data: any,
  ) {
    return await this.manufacturerPortalService.createCampaign(manufacturerId, data);
  }
}

