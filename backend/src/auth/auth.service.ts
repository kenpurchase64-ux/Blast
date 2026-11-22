import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../database/supabase.service';

export interface AuthUserContext {
  id: string;
  email?: string;
  role?: string;
  access_token?: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get adminClient() {
    return this.supabaseService.getSupabase();
  }

  /**
   * Registers a user with Supabase Auth and ensures a matching row exists in
   * the profiles table (with the requested role) so the RolesGuard works.
   */
  async register(email: string, password: string, role?: string) {
    const profileRole = role || 'renter';

    const { data, error } = await this.adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      // The handle_new_user trigger reads the role from raw_user_meta_data.
      user_metadata: { role: profileRole },
    });

    if (error) throw new UnauthorizedException(error.message);

    const user = data.user;

    // Create/ensure the profile row using the service-role client.
    if (user) {
      await this.adminClient
        .from('profiles')
        .upsert(
          { id: user.id, email, role: profileRole },
          { onConflict: 'id' },
        );

      // The legacy schema links gear.manufacturer_id -> manufacturers(id).
      // Make sure every manufacturer account also has a manufacturers row so
      // gear created by them passes the foreign key.
      if (profileRole === 'manufacturer') {
        await this.adminClient
          .from('manufacturers')
          .upsert(
            { id: user.id, name: email, owner_id: user.id, is_verified: false },
            { onConflict: 'id' },
          );
      }
    }

    return {
      user: {
        id: user?.id,
        email: user?.email,
        role: profileRole,
      },
      message: 'Registration successful',
    };
  }

  /**
   * Logs a user in with Supabase Auth (email + password) and enriches the
   * response with the application role from the profiles table.
   */
  async login(email: string, password: string) {
    const { data, error } = await this.adminClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      throw new UnauthorizedException(error?.message || 'Invalid credentials');
    }

    const role = await this.getUserRole(data.user.id);

    return {
      message: 'Login successful',
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      user: {
        id: data.user.id,
        email: data.user.email,
        role,
      },
    };
  }

  /** Resolves the authenticated user's context (used by the JWT middleware). */
  async getUserFromToken(token: string): Promise<AuthUserContext | null> {
    const user = await this.supabaseService.getUserFromToken(token);
    if (!user) return null;

    const role = await this.getUserRole(user.id);
    return {
      id: user.id,
      email: user.email,
      role,
      access_token: token,
    };
  }

  private async getUserRole(userId: string): Promise<string | undefined> {
    try {
      const { data } = await this.adminClient
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      return data?.role;
    } catch {
      return undefined;
    }
  }
}

