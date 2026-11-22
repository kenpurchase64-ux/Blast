import { Controller, Get, Query, ParseIntPipe, ParseFloatPipe } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';

@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get('discovery')
  async getMarketplaceGear(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('providerType') providerType?: string,
    @Query('listingType') listingType?: string,
    @Query('limit', ParseIntPipe) limit?: number,
    @Query('offset', ParseIntPipe) offset?: number,
    @Query('sortBy') sortBy?: string,
  ) {
    return this.marketplaceService.getMarketplaceGear({
      category,
      search,
      providerType,
      listingType,
      limit,
      offset,
      sortBy,
    });
  }

  @Get('count')
  async countMarketplaceGear(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('providerType') providerType?: string,
    @Query('listingType') listingType?: string,
  ) {
    return this.marketplaceService.countMarketplaceGear({
      category,
      search,
      providerType,
      listingType,
    });
  }

  @Get('price-preview')
  async getPricePreview(
    @Query('gearId') gearId: string,
    @Query('hours', ParseFloatPipe) hours: number,
    @Query('logisticsType') logisticsType?: string,
    @Query('listingType') listingType?: string,
  ) {
    return this.marketplaceService.getPricePreview(
      gearId,
      hours,
      logisticsType || 'standard',
      listingType,
    );
  }
}

