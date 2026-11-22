import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { GearService } from './gear.service';
import { GearController } from './gear.controller';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [DatabaseModule, ConfigModule, StorageModule, AuthModule],
  controllers: [GearController],
  providers: [GearService],
  exports: [GearService],
})
export class GearModule {}

