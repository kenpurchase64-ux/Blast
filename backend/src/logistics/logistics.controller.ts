import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { LogisticsService } from './logistics.service';

@Controller('logistics')
export class LogisticsController {
  constructor(private readonly logisticsService: LogisticsService) {}

  @Post('register-partner')
  async registerPartner(@Body() partnerData: any) {
    return this.logisticsService.registerDeliveryPartner(partnerData);
  }

  @Get('partners')
  async getAllPartners() {
    return this.logisticsService.getAllPartners();
  }

  @Get('partners/:partnerId')
  async getPartnerProfile(@Param('partnerId') partnerId: string) {
    return this.logisticsService.getPartnerProfile(partnerId);
  }

  @Get('pending')
  async getPendingRequests(@Query('transportType') transportType?: string) {
    return this.logisticsService.getPendingRequests(transportType);
  }

  @Post('requests')
  async createDeliveryRequest(@Body() body: { booking_id: string, delivery_type?: 'pickup' | 'delivery' | 'round_trip' }) {
    return this.logisticsService.createDeliveryRequest(body.booking_id, body.delivery_type);
  }

  @Post('accept')
  async acceptDelivery(@Body() body: { delivery_id: string, partner_id: string }) {
    return this.logisticsService.acceptDelivery(body.delivery_id, body.partner_id);
  }

  @Patch('status')
  async updateDeliveryStatus(@Body() body: { delivery_id: string, status: string }) {
    return this.logisticsService.updateDeliveryStatus(body.delivery_id, body.status);
  }

  @Get('requests/:deliveryId')
  async getDelivery(@Param('deliveryId') deliveryId: string) {
    return this.logisticsService.getDeliveryById(deliveryId);
  }

  @Patch('requests/:deliveryId/location')
  async updateLocation(
    @Param('deliveryId') deliveryId: string,
    @Body() body: { latitude: number, longitude: number }
  ) {
    return this.logisticsService.updateLocation(deliveryId, body.latitude, body.longitude);
  }

  @Patch('requests/:deliveryId/complete')
  async completeDelivery(
    @Param('deliveryId') deliveryId: string,
    @Body() body: { final_cost: number }
  ) {
    return this.logisticsService.completeDelivery(deliveryId, body.final_cost);
  }

  @Get('partner/:partnerId/deliveries')
  async getPartnerDeliveries(@Param('partnerId') partnerId: string) {
    return this.logisticsService.getPartnerDeliveries(partnerId);
  }
}
