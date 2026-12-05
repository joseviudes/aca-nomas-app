import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { CONTROL_CHARACTERS } from '../contract/constants.js';
import { ValidationError, type FieldIssue } from '../errors/http-errors.js';

interface RequestSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

type Location = keyof RequestSchemas;

const LOCATIONS: Location[] = ['body', 'params', 'query'];

const CONTROL_CHAR_MESSAGE = 'No puede contener caracteres de control';

// Recorre strings, arrays y objetos planos antes de safeParse para detectar caracteres de control
// (por ejemplo \0, \n o \t) antes de que trim() los recorte o de que \0 llegue a PostgreSQL.
export function findControlCharIssues(value: unknown, basePath: string): FieldIssue[] {
  if (typeof value === 'string') {
    return CONTROL_CHARACTERS.test(value)
      ? [{ path: basePath, message: CONTROL_CHAR_MESSAGE }]
      : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findControlCharIssues(item, `${basePath}.${index}`));
  }

  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      findControlCharIssues(entry, `${basePath}.${key}`),
    );
  }

  return [];
}

// Valida y reemplaza cada parte de la request por su versión parseada (con tipos y valores por defecto).
export function validate(schemas: RequestSchemas): RequestHandler {
  return (req, _res, next) => {
    const issues: FieldIssue[] = [];

    for (const location of LOCATIONS) {
      const schema = schemas[location];
      if (!schema) continue;

      const controlCharIssues = findControlCharIssues(req[location], location);
      const controlCharPaths = new Set(controlCharIssues.map((issue) => issue.path));
      issues.push(...controlCharIssues);

      const result = schema.safeParse(req[location]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          const path = [location, ...issue.path].join('.');
          if (controlCharPaths.has(path)) continue;
          issues.push({ path, message: issue.message });
        }
        continue;
      }

      if (controlCharIssues.length > 0) continue;

      // En Express 5 req.query es un getter: hay que redefinirlo en vez de asignarlo.
      Object.defineProperty(req, location, { value: result.data, writable: true });
    }

    if (issues.length > 0) {
      next(new ValidationError(issues));
      return;
    }
    next();
  };
}
