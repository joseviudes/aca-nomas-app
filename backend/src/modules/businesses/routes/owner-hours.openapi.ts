import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import { businessSlugParamsSchema, weeklyScheduleSchema } from '../schemas/business.schema.js';
import {
  ownerBusinessStatusSchema,
  updateOpeningHoursBodySchema,
} from '../schemas/owner-hours.schema.js';

// Documentación del horario y el estado del dueño (US-21, US-23, US-24 y US-25), con los mismos
// esquemas Zod que validan la ruta (D-34). Se registra en src/openapi.ts. Las rutas van sin /api.
// Todas piden sesión del dueño de ese negocio: sin sesión, 401; sobre el negocio de otro dueño, 403
// (US-14); si no existe, 404.

const unauthorized = errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
  error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
});

const forbidden = errorResponse('El negocio es de otro dueño (FORBIDDEN)', {
  error: { code: 'FORBIDDEN', message: 'El negocio es de otro dueño', details: [] },
});

const notFound = errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
  error: { code: 'BUSINESS_NOT_FOUND', message: 'No se encontró el negocio', details: [] },
});

const security = [{ sessionCookie: [] }];
const tags = ['Panel del dueño'];

export const ownerHoursPaths: ZodOpenApiPathsObject = {
  '/businesses/{slug}/opening-hours': {
    get: {
      tags,
      summary: 'Devuelve el horario semanal del negocio para el dueño',
      description:
        'Panel (US-21). Con sesión del dueño de ese negocio. Devuelve los 7 días con sus turnos ' +
        'y el día local de hoy, con la misma forma que schedule en GET /api/businesses/:slug. ' +
        'Funciona cualquiera sea el estado de aprobación (pending, approved o rejected), para que ' +
        'el dueño pueda cargar o editar sus horarios antes de publicarse.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'Horario semanal actual del negocio',
          content: { 'application/json': { schema: weeklyScheduleSchema } },
        },
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
    put: {
      tags,
      summary: 'Reemplaza el horario semanal del negocio',
      description:
        'Panel (US-21 y US-22). Con sesión del dueño de ese negocio. Reemplaza el horario ' +
        'completo: se mandan siempre los 7 días, cada uno una sola vez y en cualquier orden, ' +
        'y lo que había antes se descarta. Un día sin turnos es un día cerrado (RN-03). Cada día ' +
        'admite hasta 2 turnos que no se superpongan: el fin es exclusivo, así que 08:00–12:00 y ' +
        '12:00–16:00 valen. Las horas son locales de la localidad, en HH:mm. Un turno con fin ' +
        'menor o igual al inicio cruza la medianoche y pertenece al día en que empieza (RN-02): ' +
        'el de lunes 19:00–03:00 mantiene abierto el negocio el martes hasta las 03:00. "Copiar ' +
        'a todos los días" (US-22) lo resuelve el panel y guarda con esta misma ruta. Responde ' +
        'con el horario guardado, con la misma forma que GET /api/businesses/:slug/opening-hours. ' +
        'Guardar el horario no cambia la pausa ni "hoy no abro".',
      security,
      requestParams: { path: businessSlugParamsSchema },
      requestBody: { content: { 'application/json': { schema: updateOpeningHoursBodySchema } } },
      responses: {
        '200': {
          description: 'Horario guardado, tal como lo ve la ficha pública',
          content: { 'application/json': { schema: weeklyScheduleSchema } },
        },
        '400': errorResponse(
          'Faltan días, hay uno repetido, un día tiene más de 2 turnos o se superponen, o una hora no es HH:mm (VALIDATION_ERROR)',
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Los datos enviados no son válidos',
              details: [
                {
                  path: 'body.days.0.shifts',
                  message: 'Los turnos de un mismo día no pueden superponerse',
                },
              ],
            },
          },
        ),
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
  },
  '/businesses/{slug}/status': {
    get: {
      tags,
      summary: 'Devuelve cómo figura el negocio ahora, con su motivo',
      description:
        'Panel (US-25). Con sesión del dueño de ese negocio. Es el mismo estado que ve el ' +
        'visitante en la ficha pública (RN-01: pausa, "hoy no abro" y después el horario ' +
        'semanal, en ese orden), con la hora de cierre si está abierto y la próxima apertura si ' +
        'no, en UTC. Suma reason, el motivo (los textos los pone el panel), e isPaused y ' +
        'closedToday, para saber qué botón mostrar: "Reactivar" o "Deshacer". isPaused y ' +
        'closedToday se informan aunque el otro tape el estado: un negocio pausado con "hoy no ' +
        'abro" marcado figura paused, con los dos en true.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'El estado actual con su motivo',
          content: { 'application/json': { schema: ownerBusinessStatusSchema } },
        },
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
  },
  '/businesses/{slug}/closed-today': {
    put: {
      tags,
      summary: 'Marca "hoy no abro"',
      description:
        'Panel (US-23). Con sesión del dueño de ese negocio. No lleva cuerpo: el servidor ' +
        'guarda la fecha de hoy en la zona horaria de la localidad, no la que mande el ' +
        'navegador. Solo vale para esa fecha: al día siguiente el negocio vuelve solo a su ' +
        'horario normal, sin que el dueño haga nada. Repetir la petición deja el mismo resultado. ' +
        'Un negocio pausado puede marcarlo: sigue figurando pausado hasta que lo reactive. ' +
        'Responde con el estado nuevo, igual que GET /api/businesses/:slug/status.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'Marcado. El estado ahora figura closed_today (salvo que esté pausado)',
          content: { 'application/json': { schema: ownerBusinessStatusSchema } },
        },
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
    delete: {
      tags,
      summary: 'Quita "hoy no abro"',
      description:
        'Panel (US-23, "deshacer"). Con sesión del dueño de ese negocio. Siempre responde 204, ' +
        'haya o no una marca de hoy: deshacer algo que ya no está no es un error. El panel ' +
        'pide el estado nuevo con GET /api/businesses/:slug/status.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '204': { description: '"Hoy no abro" quitado' },
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
  },
  '/businesses/{slug}/pause': {
    put: {
      tags,
      summary: 'Pausa el negocio',
      description:
        'Panel (US-24). Con sesión del dueño de ese negocio. No lleva cuerpo. Un negocio ' +
        'pausado nunca figura abierto, tenga el horario que tenga (RN-01), y no tiene próxima ' +
        'apertura: depende de cuándo lo reactive el dueño. La pausa no vence sola: dura hasta que ' +
        'se reactiva con DELETE. El horario cargado se conserva. Repetir la petición deja el ' +
        'mismo resultado. Responde con el estado nuevo, igual que GET /api/businesses/:slug/status.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'Pausado. El estado ahora figura paused',
          content: { 'application/json': { schema: ownerBusinessStatusSchema } },
        },
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
    delete: {
      tags,
      summary: 'Reactiva el negocio',
      description:
        'Panel (US-24). Con sesión del dueño de ese negocio. Siempre responde 204, haya o no ' +
        'pausa. Después de reactivar, el negocio vuelve a figurar según "hoy no abro" y su ' +
        'horario. El panel pide el estado nuevo con GET /api/businesses/:slug/status.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '204': { description: 'Negocio reactivado' },
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
      },
    },
  },
};
