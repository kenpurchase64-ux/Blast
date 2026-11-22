import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { ManufacturerContractDto } from '../dto/manufacturer-contract.dto';

@Controller('inventory/contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  async createContract(@Body() data: ManufacturerContractDto) {
    return await this.contractsService.createContract(data);
  }

  @Get('manufacturer/:manufacturerId')
  async getContractsByManufacturer(@Param('manufacturerId') manufacturerId: string) {
    return await this.contractsService.getContractsByManufacturer(manufacturerId);
  }

  @Get(':id')
  async getContractById(@Param('id') id: string) {
    return await this.contractsService.getContractById(id);
  }

  @Patch(':id')
  async updateContract(
    @Param('id') id: string,
    @Body() data: Partial<ManufacturerContractDto>,
  ) {
    return await this.contractsService.updateContract(id, data);
  }

  @Delete(':id')
  async deleteContract(@Param('id') id: string) {
    return await this.contractsService.deleteContract(id);
  }
}