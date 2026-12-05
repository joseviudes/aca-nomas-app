// Cuánto dura una sesión: lo que vive el JWT y la cookie que lo lleva (D-10). No hay renovación
// automática: pasado este tiempo, el dueño vuelve a iniciar sesión.
export const SESSION_TTL_SECONDS = 8 * 60 * 60;
