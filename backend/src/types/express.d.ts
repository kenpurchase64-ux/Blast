// Augment the Express Request type so route handlers and guards can access
// the authenticated user attached by the JwtAuthMiddleware.
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
        role?: string;
        access_token?: string;
      };
    }
  }
}

export {};
