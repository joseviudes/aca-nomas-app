import jwt from 'jsonwebtoken';
import { USER_ROLES } from '../../shared/contract/constants.js';
import type { AuthenticatedUser, TokenService } from '../../shared/ports/token.service.js';

const ALGORITHM = 'HS256';
const ROLES: readonly string[] = USER_ROLES;

// JWT firmado con HS256 (D-10). El id va en `sub` y el rol en `role`; nada más, y nunca datos sensibles.
export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly ttlSeconds: number,
  ) {}

  sign(user: AuthenticatedUser): string {
    return jwt.sign({ role: user.role }, this.secret, {
      algorithm: ALGORITHM,
      subject: user.id,
      expiresIn: this.ttlSeconds,
    });
  }

  verify(token: string): AuthenticatedUser | null {
    try {
      // Se fija el algoritmo: un token firmado con otro (o con "none") no pasa.
      const payload = jwt.verify(token, this.secret, { algorithms: [ALGORITHM] });
      if (typeof payload === 'string') return null;

      const { sub, role } = payload;
      if (typeof sub !== 'string' || typeof role !== 'string' || !ROLES.includes(role)) return null;
      return { id: sub, role: role as AuthenticatedUser['role'] };
    } catch {
      return null;
    }
  }
}
