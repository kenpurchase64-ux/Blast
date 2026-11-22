import { Module } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { CampaignGearMappingService } from './campaign-gear-mapping.service';
import { CampaignGearMappingController } from './campaign-gear-mapping.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [CampaignsService, CampaignGearMappingService],
  controllers: [CampaignsController, CampaignGearMappingController],
  exports: [CampaignsService],
})
export class CampaignsModule {}
