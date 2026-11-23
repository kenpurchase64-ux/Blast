import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Query,
  Req,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { BookingService } from './booking.service';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Get()
  async allBookings(@Req() request: any) {
    if (!request.user) {
      throw new UnauthorizedException('Sign in to view bookings');
    }
    return this.bookingService.getMyBookings(request.user.id);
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

  @Get('mine')
  async myBookings(@Req() request: any) {
    if (!request.user) {
      throw new UnauthorizedException('Sign in to view your bookings');
    }
    return this.bookingService.getMyBookings(request.user.id);
  }

  @Get(':id')
  async getBookingById(@Param('id') id: string) {
    return this.bookingService.getBookingById(id);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Req() request: any,
  ) {
    if (!request.user) {
      throw new UnauthorizedException('Sign in to update bookings');
    }
    const booking = await this.bookingService.getBookingById(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    if (booking.user_id && booking.user_id !== request.user.id) {
      throw new ForbiddenException('You can only manage your own bookings');
    }
    return this.bookingService.updateBookingStatus(id, status);
  }

  @Post()
  async createBooking(@Body() bookingData: any) {
    return this.bookingService.createBooking(bookingData);
  }
}


