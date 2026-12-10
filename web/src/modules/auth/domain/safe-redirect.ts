// Acepta solo rutas internas relativas para evitar redirecciones abiertas tras iniciar sesión.
export function safeRedirect(nextPath: string | null | undefined): string {
  if (!nextPath) return '/';
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/';
  }
  return trimmed;
}
