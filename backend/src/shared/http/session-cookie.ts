import type { CookieOptions, Request, Response } from 'express';

// Nombre de la cookie con el JWT de la sesión (D-10). El frontend no la lee: es httpOnly.
export const SESSION_COOKIE_NAME = 'session';

export type SameSite = 'lax' | 'strict' | 'none';

export interface SessionCookieConfig {
  // En producción la cookie solo viaja por HTTPS. Con SameSite=None el navegador lo exige siempre.
  secure: boolean;
  sameSite: SameSite;
  // Cuánto dura la cookie. Tiene que coincidir con la vida del JWT.
  maxAgeMs: number;
}

// Arma y lee la cookie de sesión. Sin lógica de negocio: la usan el controlador de auth (al iniciar
// y cerrar sesión) y el middleware requireAuth (al leerla).
export class SessionCookie {
  constructor(private readonly config: SessionCookieConfig) {}

  private get options(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.secure || this.config.sameSite === 'none',
      sameSite: this.config.sameSite,
      path: '/',
    };
  }

  set(res: Response, token: string): void {
    res.cookie(SESSION_COOKIE_NAME, token, { ...this.options, maxAge: this.config.maxAgeMs });
  }

  // clearCookie solo borra si los atributos coinciden con los de set (sin maxAge).
  clear(res: Response): void {
    res.clearCookie(SESSION_COOKIE_NAME, this.options);
  }

  read(req: Request): string | undefined {
    const token: unknown = (req.cookies as Record<string, unknown> | undefined)?.[
      SESSION_COOKIE_NAME
    ];
    return typeof token === 'string' && token.length > 0 ? token : undefined;
  }
}
