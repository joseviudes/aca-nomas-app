import type { SessionUser } from '../schemas/auth.schema';

// Ruta inicial por defecto según el rol autenticado en el panel.
export function getDefaultPathForRole(role: SessionUser['role'] | undefined): string {
  return role === 'admin' ? '/admin/solicitudes' : '/';
}

// Resuelve una ruta interna segura desde location.state.from para evitar open redirects
// (como //sitio-externo.com) y bucles hacia las pantallas públicas de autenticación.
export function getSafeRedirectPath(state: unknown, defaultPath = '/'): string {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return defaultPath;
  }

  const { from } = state as { from?: unknown };
  let candidate: string | null = null;

  if (typeof from === 'string') {
    candidate = from;
  } else if (from && typeof from === 'object' && 'pathname' in from) {
    const location = from as { pathname?: unknown; search?: unknown; hash?: unknown };
    if (typeof location.pathname === 'string') {
      const search = typeof location.search === 'string' ? location.search : '';
      const hash = typeof location.hash === 'string' ? location.hash : '';
      candidate = `${location.pathname}${search}${hash}`;
    }
  }

  if (
    !candidate ||
    !candidate.startsWith('/') ||
    candidate.startsWith('//') ||
    candidate === '/ingresar' ||
    candidate === '/registro'
  ) {
    return defaultPath;
  }

  return candidate;
}
