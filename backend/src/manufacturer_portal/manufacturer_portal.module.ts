import { Module } from '@nestjs/common';
import { ManufacturerPortalService } from './manufacturer_portal.service';
import { ManufacturerPortalController } from './manufacturer_portal.controller';
import { DatabaseModule } from '../database/database.module';
import { CampaignsModule } from '../campaigns/campaigns.module';

@Module({
  imports: [DatabaseModule, CampaignsModule],
  controllers: [ManufacturerPortalController],
  providers: [ManufacturerPortalService],
})
export class ManufacturerPortalModule {}
