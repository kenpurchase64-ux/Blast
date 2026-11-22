import { Controller, Post, Body, Get, Param, Patch, Delete } from '@nestjs/common';
import { InventoryBatchesService } from './inventory-batches.service';
import { BulkUploadDto } from './dto/bulk-upload.dto';
import { InventoryBatchDto } from './dto/inventory-batch.dto';

@Controller('inventory/batches')
export class InventoryBatchesController {
  constructor(private readonly inventoryBatchesService: InventoryBatchesService) {}

  @Post('upload')
  async uploadBatch(
    @Body() bulkUploadDto: BulkUploadDto,
    @Body('manufacturer_id') manufacturerId: string,
  ) {
    return await this.inventoryBatchesService.bulkUploadGear(
      bulkUploadDto.batch_name,
      bulkUploadDto.items,
      manufacturerId,
    );
  }

  @Get(':id')
  async getBatch(@Param('id') id: string) {
    return await this.inventoryBatchesService.getBatchById(id);
  }

  @Get('manufacturer/:manufacturerId')
  async getBatchesByManufacturer(@Param('manufacturerId') manufacturerId: string) {
    return await this.inventoryBatchesService.getBatchesByManufacturer(manufacturerId);
  }

  @Patch(':id')
  async updateBatch(
    @Param('id') id: string,
    @Body() data: Partial<InventoryBatchDto>,
  ) {
    return await this.inventoryBatchesService.updateBatch(id, data);
  }

  @Delete(':id')
  async deleteBatch(@Param('id') id: string) {
    return await this.inventoryBatchesService.deleteBatch(id);
  }
}
