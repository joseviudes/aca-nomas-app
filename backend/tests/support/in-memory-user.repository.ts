import type {
  NewUser,
  UserCredentials,
  UserRecord,
  UserRepository,
} from '../../src/shared/ports/user.repository.js';

// Repositorio falso en memoria para probar el módulo de auth sin PostgreSQL.
export class InMemoryUserRepository implements UserRepository {
  readonly users: UserCredentials[] = [];

  findByEmail(email: string): Promise<UserRecord | null> {
    return Promise.resolve(this.users.find((user) => user.email === email) ?? null);
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return Promise.resolve(this.users.find((user) => user.email === email) ?? null);
  }

  findById(id: string): Promise<UserRecord | null> {
    return Promise.resolve(this.users.find((user) => user.id === id) ?? null);
  }

  create(data: NewUser): Promise<UserRecord> {
    const user = { id: `user-${this.users.length + 1}`, ...data };
    this.users.push(user);
    return Promise.resolve(user);
  }

  clear(): void {
    this.users.length = 0;
  }
}
