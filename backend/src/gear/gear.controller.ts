import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { GearService } from './gear.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { StorageService } from '../storage/storage.service';

@Controller('gear')
@UseGuards(RolesGuard)
export class GearController {
  constructor(
    private readonly gearService: GearService,
    private readonly storageService: StorageService,
  ) {}

  @Get()
  async listGear() {
    return this.gearService.findAll();
  }

  @Get('search')
  async searchGear(@Query() query: any) {
    return this.gearService.searchGear(query);
  }

  @Get(':id')
  async getGearById(@Param('id', ParseUUIDPipe) id: string) {
    return this.gearService.findOne(id);
  }

  @Post()
  @Roles('host', 'manufacturer')
  @UseInterceptors(FileInterceptor('image'))
  async createGear(
    @Body() gearData: any,
    @UploadedFile() image: Express.Multer.File,
  ) {
    if (image) {
      const fileName = `gear_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      const imageUrl = await this.storageService.uploadImage(
        image.buffer,
        fileName,
        image.mimetype,
      );
      gearData.image_url = imageUrl;
    }
    return this.gearService.create(gearData);
  }

  @Put(':id')
  @Roles('host', 'manufacturer')
  @UseInterceptors(FileInterceptor('image'))
  async updateGear(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() gearData: any,
    @UploadedFile() image: Express.Multer.File,
  ) {
    if (image) {
      const fileName = `gear_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      const imageUrl = await this.storageService.uploadImage(
        image.buffer,
        fileName,
        image.mimetype,
      );
      gearData.image_url = imageUrl;
    }
    return this.gearService.update(id, gearData);
  }

  @Delete(':id')
  @Roles('host', 'manufacturer')
  async deleteGear(@Param('id', ParseUUIDPipe) id: string) {
    return this.gearService.delete(id);
  }
}

