import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthMiddleware } from './auth/middleware/jwt-auth.middleware';
import { BookingModule } from './booking/booking.module';
import { GearModule } from './gear/gear.module';
import { InventoryBatchesModule } from './inventory/inventory-batches.module';
import { LogisticsModule } from './logistics/logistics.module';
import { ProfilesModule } from './profiles/profile.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { LeadsModule } from './leads/leads.module';
import { StripeModule } from './stripe/stripe.module';
import { StorageModule } from './storage/storage.module';
import { PricingModule } from './pricing/pricing.module';
import { ManufacturerPortalModule } from './manufacturer_portal/manufacturer_portal.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { FleetModule } from './fleet/fleet.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    BookingModule,
    GearModule,
    InventoryBatchesModule,
    LogisticsModule,
    ProfilesModule,
    CampaignsModule,
    LeadsModule,
    StripeModule,
    StorageModule,
    PricingModule,
    ManufacturerPortalModule,
    MarketplaceModule,
    FleetModule,
  ],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Verifies Supabase JWTs on every request and attaches `req.user`.
    consumer.apply(JwtAuthMiddleware).forRoutes('*');
  }
}

