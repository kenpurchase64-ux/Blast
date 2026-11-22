import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { BookingService } from './booking.service';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Get()
  async allBookings() {
    return this.bookingService.findAll();
  }

  @Get('search')
  async search(@Query() query: any) {
    // Convert flat query params (lat/lng/radius) into the nested shape
    // the gear search service expects.
    const { lat, lng, radius, isAvailable, ...rest } = query;

    const filters: any = { ...rest };

    if (lat !== undefined && lng !== undefined && lat !== '' && lng !== '') {
      filters.location = {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
      };
      if (radius !== undefined && radius !== '') {
        filters.radius = parseFloat(radius);
      }
    }

    if (isAvailable !== undefined) {
      filters.isAvailable = isAvailable === 'true';
    }

    return this.bookingService.search(filters);
  }

  @Get(':id')
  async getBookingById(@Param('id') id: string) {
    return this.bookingService.getBookingById(id);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.bookingService.updateBookingStatus(id, status);
  }

  @Post()
  async createBooking(@Body() bookingData: any) {
    return this.bookingService.createBooking(bookingData);
  }
}

