import { Module } from '@nestjs/common';
import { InventoryBatchesService } from './inventory-batches.service';
import { InventoryBatchesController } from './inventory-batches.controller';
import { DatabaseModule } from '../database/database.module';
import { StorageModule } from '../storage/storage.module';
import { LogisticsModule } from '../logistics/logistics.module';
import { ContractsModule } from './contracts/contracts.module';

@Module({
  imports: [
    DatabaseModule,
    StorageModule,
    LogisticsModule,
    ContractsModule,
  ],
  providers: [InventoryBatchesService],
  controllers: [InventoryBatchesController],
  exports: [InventoryBatchesService],
})
export class InventoryBatchesModule {}