import type { UserRole } from './user.repository.js';

// Quién es el usuario de una sesión. Es lo único que viaja dentro del token: el resto se consulta
// en la base cuando hace falta (por ejemplo, en GET /api/auth/me).
export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

// Contrato para emitir y leer el token de sesión (D-10). Lo implementa JwtTokenService (D-06).
export interface TokenService {
  sign(user: AuthenticatedUser): string;
  // null si el token es inválido, está alterado o venció: quien lo llama no distingue el motivo.
  verify(token: string): AuthenticatedUser | null;
}
