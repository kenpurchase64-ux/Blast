import { Controller, Get } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';

@Controller('health')
export class HealthController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getHealth() {
    let dbStatus = 'down';
    try {
      const { error } = await this.supabaseService
        .getSupabase()
        .from('gear')
        .select('id')
        .limit(1);
      dbStatus = error ? 'down' : 'up';
    } catch {
      dbStatus = 'down';
    }

    return {
      status: 'ok',
      service: 'adventure-share-api',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
