import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { LeadsService } from './leads.service';

@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  async create(@Body() data: any) {
    return await this.leadsService.createLead(data);
  }

  @Get()
  async getAll() {
    return await this.leadsService.getLeads();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return await this.leadsService.getLeadById(id);
  }
}
