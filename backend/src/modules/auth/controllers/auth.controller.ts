import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../../shared/errors/http-errors.js';
import type { SessionCookie } from '../../../shared/http/session-cookie.js';
import type { LoginBody, RegisterBody } from '../schemas/auth.schema.js';
import type { AuthService } from '../services/auth.service.js';

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionCookie: SessionCookie,
  ) {}

  // Express 5 manda a errorHandler cualquier error de una función async, sin try/catch.
  register = async (req: Request, res: Response): Promise<void> => {
    const user = await this.authService.register(req.body as RegisterBody);
    res.status(201).json(user);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const { user, token } = await this.authService.login(req.body as LoginBody);
    this.sessionCookie.set(res, token);
    res.json(user);
  };

  logout = (_req: Request, res: Response): void => {
    this.sessionCookie.clear(res);
    res.status(204).end();
  };

  // Va detrás de requireAuth, que deja la sesión en req.user.
  me = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw new UnauthorizedError();
    res.json(await this.authService.getSessionUser(req.user.id));
  };
}
