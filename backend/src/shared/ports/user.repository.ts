import type { UserRole } from '../contract/constants.js';

export type { UserRole };

export interface UserRecord {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}

export interface NewUser {
  email: string;
  name: string | null;
  passwordHash: string;
  role: UserRole;
}

// La cuenta con su hash. Solo la usa el login para comparar la contraseña: nunca sale en una respuesta.
export interface UserCredentials extends UserRecord {
  passwordHash: string;
}

// Contrato de acceso a las cuentas. Lo implementa PrismaUserRepository (D-06).
export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  // null si no hay cuenta con ese email. Es la única consulta que devuelve el hash.
  findCredentialsByEmail(email: string): Promise<UserCredentials | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(data: NewUser): Promise<UserRecord>;
}
