import bcrypt from 'bcrypt';
import { UnauthorizedError } from '../../../shared/errors/http-errors.js';
import type { TokenService } from '../../../shared/ports/token.service.js';
import type { UserRepository } from '../../../shared/ports/user.repository.js';
import { EmailTakenError, InvalidCredentialsError } from '../domain/auth.errors.js';
import type {
  LoginBody,
  RegisterBody,
  RegisterResponse,
  SessionUser,
} from '../schemas/auth.schema.js';

// Costo del hash: cada +1 duplica el tiempo de cálculo.
const BCRYPT_ROUNDS = 10;

export interface LoginResult {
  user: SessionUser;
  // El controlador lo pone en la cookie httpOnly: nunca sale en el cuerpo de la respuesta (D-10).
  token: string;
}

export class AuthService {
  // Hash de una contraseña que nadie tiene. Cuando el email no existe se compara contra este, para
  // que el login tarde lo mismo y el tiempo de respuesta no delate qué emails tienen cuenta.
  private readonly unknownUserHash: Promise<string>;

  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
  ) {
    this.unknownUserHash = bcrypt.hash('contraseña-que-nadie-tiene', BCRYPT_ROUNDS);
  }

  async register(input: RegisterBody): Promise<RegisterResponse> {
    if (await this.users.findByEmail(input.email)) {
      throw new EmailTakenError();
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const role = input.role ?? 'owner';
    const trimmedName = input.name?.trim();
    const name = trimmedName ? trimmedName : null;
    const user = await this.users.create({ email: input.email, name, passwordHash, role });

    // Solo sale lo que promete el contrato: nunca el hash.
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }

  async login(input: LoginBody): Promise<LoginResult> {
    const account = await this.users.findCredentialsByEmail(input.email);
    const matches = await bcrypt.compare(
      input.password,
      account?.passwordHash ?? (await this.unknownUserHash),
    );
    if (!account || !matches) {
      throw new InvalidCredentialsError();
    }

    return {
      user: { id: account.id, email: account.email, name: account.name, role: account.role },
      token: this.tokens.sign({ id: account.id, role: account.role }),
    };
  }

  // GET /api/auth/me. El token puede ser válido y la cuenta ya no existir (se borró): sin cuenta no
  // hay sesión.
  async getSessionUser(userId: string): Promise<SessionUser> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new UnauthorizedError();
    }
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
