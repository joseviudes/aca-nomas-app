import type { RegisterResponse, SessionUser } from '../schemas/auth.schema';

// Datos de ejemplo para pruebas del registro de dueño (D-40).
export const registerOwnerFixture: RegisterResponse = {
  id: 'b3f1c2d4-0000-4000-8000-000000000000',
  email: 'duena@ejemplo.com',
};

// Datos de ejemplo para pruebas de sesión de dueño (D-40).
export const sessionUserFixture: SessionUser = {
  id: 'b3f1c2d4-0000-4000-8000-000000000000',
  email: 'duena@ejemplo.com',
  name: null,
  role: 'owner',
};
