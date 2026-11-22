import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../auth.service';

/**
 * Validates the Supabase JWT from the Authorization header (when present) and
 * attaches the user context to `req.user` so the RolesGuard can enforce roles.
 * Requests without a token continue unauthenticated.
 */
@Injectable()
export class JwtAuthMiddleware implements NestMiddleware {
  constructor(private readonly authService: AuthService) {}

  async use(req: Request, _res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring('Bearer '.length);
      try {
        const user = await this.authService.getUserFromToken(token);
        if (user) {
          req.user = user;
        }
      } catch {
        // Invalid/expired token: continue unauthenticated; the RolesGuard
        // will reject role-protected endpoints.
      }
    }

    next();
  }
}
