import { Controller, Get, Patch, Body, Param, Query } from '@nestjs/common';
import { FleetService } from './fleet.service';

@Controller('fleet')
export class FleetController {
  constructor(private readonly fleetService: FleetService) {}

  @Get('stats')
  async getStats(@Query('manufacturerId') manufacturerId: string) {
    return await this.fleetService.getFleetStats(manufacturerId);
  }

  @Get('items')
  async getItems(
    @Query('manufacturerId') manufacturerId: string,
    @Query('status') status?: string,
  ) {
    return await this.fleetService.getFleetItems(manufacturerId, status);
  }

  @Patch('items/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Query('manufacturerId') manufacturerId: string,
    @Body('status') status: string,
  ) {
    return await this.fleetService.updateFleetItemStatus(manufacturerId, id, status);
  }
}
