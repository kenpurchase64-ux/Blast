import { Controller, Get, Query } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { parseOptionalInt } from '../common/parse-optional';

@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get('discovery')
  async getMarketplaceGear(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('providerType') providerType?: string,
    @Query('listingType') listingType?: string,
    @Query('limit') limitRaw?: string,
    @Query('offset') offsetRaw?: string,
    @Query('sortBy') sortBy?: string,
  ) {
    return this.marketplaceService.getMarketplaceGear({
      category,
      search,
      providerType,
      listingType,
      limit: parseOptionalInt(limitRaw),
      offset: parseOptionalInt(offsetRaw),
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
    @Query('hours') hoursRaw?: string,
    @Query('logisticsType') logisticsType?: string,
    @Query('listingType') listingType?: string,
  ) {
    const hours = Number(hoursRaw);
    return this.marketplaceService.getPricePreview(
      gearId,
      Number.isFinite(hours) ? hours : 0,
      logisticsType || 'standard',
      listingType,
    );
  }
}


