import { Controller, Get, Patch, Body, Param } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './profile.dto';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get(':id')
  async getProfile(@Param('id') id: string) {
    return this.profileService.getProfile(id);
  }

  @Patch(':id')
  async updateProfile(@Param('id') id: string, @Body() updateData: UpdateProfileDto) {
    return this.profileService.updateProfile(id, updateData);
  }
}
