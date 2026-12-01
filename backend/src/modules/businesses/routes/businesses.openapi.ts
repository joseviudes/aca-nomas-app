import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import {
  businessDetailSchema,
  businessListQuerySchema,
  businessListResponseSchema,
  businessSlugParamsSchema,
} from '../schemas/business.schema.js';

// Documentación del módulo (D-34), con los mismos esquemas Zod que validan la ruta.
// Se registra en src/openapi.ts. Las rutas van sin /api.
export const businessesPaths: ZodOpenApiPathsObject = {
  '/businesses': {
    get: {
      tags: ['Negocios'],
      summary: 'Lista los negocios de la localidad, paginados',
      description:
        'Público, sin sesión (US-01). Trae 20 negocios por página por defecto y 100 como máximo. ' +
        'Una página fuera de rango devuelve data vacía, no un error. status es el estado en el ' +
        'momento de la consulta, en la zona horaria de la localidad: en pausa, "hoy no abro" y ' +
        'después el horario semanal, en ese orden (RN-01). category (US-03) es el slug de un rubro ' +
        '(los de GET /api/categories): devuelve solo los negocios de ese rubro, y un rubro que no ' +
        'existe da una lista vacía, no un error. q (US-02) es el texto a buscar, hasta 100 ' +
        'caracteres: busca en el nombre y en la descripción, sin distinguir mayúsculas ni tildes ' +
        '("cafe" encuentra "Café"). Un q vacío cuenta como ausente, y se combina con category: ' +
        'devuelve los negocios que cumplen los dos. openNow (US-04) es true o false: con true ' +
        'devuelve solo los negocios con status.state open en el momento de la consulta; un negocio ' +
        'pausado o con "hoy no abro" nunca figura abierto (RN-01). Con false, o sin openNow, no ' +
        'filtra: no devuelve "solo los cerrados". Se combina con q y category. total y la ' +
        'paginación cuentan solo los negocios encontrados, y si no hay ninguno, data viene vacía. ' +
        'Orden (US-05): los negocios abiertos van primero y, dentro de cada grupo, los más cercanos ' +
        'al visitante. Sin lat y lng, los abiertos siguen primero y dentro de cada grupo el orden ' +
        'es por nombre. lat (-90 a 90) y lng (-180 a 180) (US-06) son la ubicación del visitante: ' +
        'van juntas, y mandar una sola da 400. Con ellas, cada negocio trae distanceMeters (metros ' +
        'en línea recta) y distanceFormatted, listo para mostrar ("350 m" por debajo de 1 km y ' +
        '"1,2 km" desde 1 km). Sin ellas, o si el negocio no tiene coordenadas, los dos vienen en ' +
        'null; un negocio sin coordenadas va después de los que tienen distancia de su grupo.',
      requestParams: { query: businessListQuerySchema },
      responses: {
        '200': {
          description: 'Una página del listado',
          content: { 'application/json': { schema: businessListResponseSchema } },
        },
        // La respuesta real de ?limit=500. El message de details sale del locale de Zod (config/zod.ts).
        '400': errorResponse('page, limit, lat o lng no son válidos (VALIDATION_ERROR)', {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [
              {
                path: 'query.limit',
                message: 'Demasiado grande: se esperaba que número fuera <=100',
              },
            ],
          },
        }),
      },
    },
  },
  '/businesses/{slug}': {
    get: {
      tags: ['Negocios'],
      summary: 'Devuelve la ficha pública de un negocio',
      description:
        'Público, sin sesión (US-08 y US-09). La web la muestra en /negocios/[slug] (D-29). Si el ' +
        'negocio no existe, responde 404 y la web muestra su página 404 (RF-08). Un slug mal ' +
        'escrito (con mayúsculas o tildes) también da 404: ningún negocio lo tiene. status es el ' +
        'estado en el momento de la consulta (RN-01), con la hora de cierre si está abierto y la ' +
        'próxima apertura si no, en UTC. schedule es el horario semanal en hora local de la ' +
        'localidad: siempre 7 días de lunes a domingo, con today para marcar el día de hoy. La ' +
        'web no calcula nada: muestra lo que devuelve la API.',
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'La ficha del negocio',
          content: { 'application/json': { schema: businessDetailSchema } },
        },
        '404': errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
          error: {
            code: 'BUSINESS_NOT_FOUND',
            message: 'No se encontró el negocio',
            details: [],
          },
        }),
      },
    },
  },
};
