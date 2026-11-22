import { Module } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule, CampaignsModule],
  providers: [PricingService],
  exports: [PricingService],
})
export class PricingModule {}

