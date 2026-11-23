import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  // Client used for data access. Prefers the service-role key (bypasses RLS,
  // appropriate for a trusted backend) and falls back to the anon key.
  private supabase: SupabaseClient;
  // Client with the anon key, used to verify end-user JWTs.
  private authClient: SupabaseClient;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseAnonKey = this.configService.get<string>('SUPABASE_ANON_KEY');
    const serviceRoleKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Supabase URL and Anon Key are not defined in the environment variables.');
    }


    this.supabase = createClient(supabaseUrl, serviceRoleKey || supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    this.authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  getSupabase(): SupabaseClient {
    return this.supabase;
  }

  /**
   * Validates a Supabase access token and returns the user plus their
   * application role (read from the profiles table) when available.
   */
  async getUserFromToken(token: string): Promise<User | null> {
    const { data, error } = await this.authClient.auth.getUser(token);
    if (error || !data?.user) return null;
    return data.user;
  }
}

