import { Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { DatabaseModule } from '../database/database.module';
import { PricingModule } from '../pricing/pricing.module';
import { GearModule } from '../gear/gear.module';
import { StripeModule } from '../stripe/stripe.module';
import { LogisticsModule } from '../logistics/logistics.module';

@Module({
  imports: [DatabaseModule, PricingModule, GearModule, StripeModule, LogisticsModule],
  providers: [BookingService],
  controllers: [BookingController],
})
export class BookingModule {}

