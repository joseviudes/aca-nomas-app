import { DateTime } from 'luxon';

// Fecha de hoy en la localidad, `AAAA-MM-DD`: la que se guarda en "hoy no abro" (US-23). Es la fecha
// local y no la UTC: a las 22:00 en Buenos Aires ya es el día siguiente en UTC. Es una función
// pura: no lee el reloj (RN-10).
export function localDate(now: Date, timezone: string): string {
  const date = DateTime.fromJSDate(now, { zone: timezone }).toISODate();
  // Solo es null si la fecha es inválida, y un Date válido en una zona válida no lo es.
  if (date === null) throw new Error(`No se pudo calcular la fecha local en ${timezone}`);
  return date;
}
