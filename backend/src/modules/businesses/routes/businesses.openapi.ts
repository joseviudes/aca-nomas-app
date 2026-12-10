import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { paginationQuerySchema } from '../../../shared/pagination/pagination.js';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import {
  businessDetailSchema,
  businessListQuerySchema,
  businessListResponseSchema,
  businessSlugParamsSchema,
} from '../schemas/business.schema.js';
import {
  createBusinessBodySchema,
  ownerBusinessListResponseSchema,
  ownerBusinessSchema,
  updateBusinessBodySchema,
} from '../schemas/owner-business.schema.js';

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
        'existe da una lista vacía, no un error. locality es el slug de una localidad (los de ' +
        'GET /api/localities): devuelve solo los negocios de esa localidad, y una localidad que no ' +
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
        'null; un negocio sin coordenadas va después de los que tienen distancia de su grupo. Cada ' +
        'negocio trae su ubicación en lat y lng (US-07), para dibujar el pin en el mapa: las dos ' +
        'con valor o las dos en null si el dueño todavía no la marcó (US-18). No son la ubicación ' +
        'del visitante, que es lo que mandan lat y lng de la consulta.',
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
    post: {
      tags: ['Panel del dueño'],
      summary: 'Crea la ficha del negocio del dueño con sesión',
      description:
        'Panel (US-15, US-16 y US-17). Con sesión del dueño. El slug se genera del nombre ' +
        '("Panadería La Espiga" da panaderia-la-espiga) y, si ya existe, suma un número ' +
        '(panaderia-la-espiga-2); después nunca cambia (RN-05). La localidad la asigna el ' +
        'servidor: el MVP tiene una sola, Mantilla (D-65). El rubro va por su slug (categorySlug, ' +
        'de GET /api/categories). Cada dueño tiene un solo negocio en el MVP: si ya tiene uno, ' +
        'responde 409. El WhatsApp va en formato internacional (se limpian espacios, guiones y ' +
        'paréntesis) y el Instagram sin @ (si viene con @, se saca). Un canal con isPublic en ' +
        'false se guarda pero no sale en la ficha pública (RN-06). lat (-90 a 90) y lng (-180 a 180) ' +
        'son opcionales y van juntas para marcar la ubicación inicial en el mapa. La ficha nace en ' +
        'estado pending y aparece en el directorio público una vez aprobada por un administrador.',
      security: [{ sessionCookie: [] }],
      requestBody: { content: { 'application/json': { schema: createBusinessBodySchema } } },
      responses: {
        '201': {
          description: 'Ficha creada, como la ve el dueño',
          content: { 'application/json': { schema: ownerBusinessSchema } },
        },
        '400': errorResponse('Los datos no son válidos, o el rubro no existe (VALIDATION_ERROR)', {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [
              {
                path: 'body.description',
                message: 'Demasiado grande: se esperaba que string tuviera <=80 caracteres',
              },
            ],
          },
        }),
        '401': errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
          error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
        }),
        '403': errorResponse('La cuenta no tiene rol de dueño ni administrador (FORBIDDEN)', {
          error: { code: 'FORBIDDEN', message: 'No tenés permiso para esta acción', details: [] },
        }),
        '409': errorResponse('El dueño ya tiene un negocio (BUSINESS_ALREADY_EXISTS)', {
          error: {
            code: 'BUSINESS_ALREADY_EXISTS',
            message: 'Ya tenés un negocio cargado',
            details: [],
          },
        }),
      },
    },
  },
  '/me/businesses': {
    get: {
      tags: ['Panel del dueño'],
      summary: 'Lista los negocios del dueño con sesión',
      description:
        'Panel (US-15). Con todos sus datos, incluidos los canales ocultos y su interruptor. ' +
        'Con la regla de un negocio por dueño (D-65) trae 0 o 1 elemento; una cuenta nueva, sin ' +
        'ficha, recibe data vacía y el panel le muestra el formulario de alta. Es paginada como ' +
        'el resto de las listas (D-25). lat y lng (US-18) son la ubicación guardada, o null si ' +
        'todavía no la marcó: el selector del panel arranca desde ahí.',
      security: [{ sessionCookie: [] }],
      requestParams: { query: paginationQuerySchema },
      responses: {
        '200': {
          description: 'Una página con los negocios del dueño',
          content: { 'application/json': { schema: ownerBusinessListResponseSchema } },
        },
        '400': errorResponse('page o limit no son válidos (VALIDATION_ERROR)'),
        '401': errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
          error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
        }),
        '403': errorResponse('La cuenta no tiene rol de dueño ni administrador (FORBIDDEN)', {
          error: { code: 'FORBIDDEN', message: 'No tenés permiso para esta acción', details: [] },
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
        'web no calcula nada: muestra lo que devuelve la API. channels (US-16) trae solo los ' +
        'canales que el dueño dejó visibles: uno oculto no figura, y sin ninguno visible viene ' +
        'vacía (RN-06). Cada canal trae su url (US-10, D-67), lista para el botón: ' +
        'https://wa.me/<número sin +> con un mensaje inicial para WhatsApp y ' +
        'https://www.instagram.com/<usuario> para Instagram; value es el texto para mostrar. ' +
        'directionsUrl es el enlace de "Cómo llegar": Google Maps con las coordenadas del ' +
        'negocio como destino, o null si el negocio no tiene ubicación (US-18): en ese ' +
        'caso la web no muestra el botón. paymentMethods y ' +
        'offersDelivery (US-17) son los medios de pago y la entrega a domicilio que cargó el dueño.',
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
    patch: {
      tags: ['Panel del dueño'],
      summary: 'Edita la ficha de un negocio del dueño',
      description:
        'Panel (US-15, US-16 y US-17). Con sesión del dueño de ese negocio: sin sesión, 401; ' +
        'sobre el negocio de otro dueño, 403 (US-14). Se manda solo lo que cambia; el cuerpo ' +
        'tiene que traer al menos un dato. El slug no cambia aunque se edite el nombre (RN-05). ' +
        'description en null o vacía borra la descripción. En channels, un canal sin la clave ' +
        'queda como está y con null se borra; si se manda, value e isPublic van los dos. ' +
        'paymentMethods reemplaza la lista entera. lat (-90 a 90) y lng (-180 a 180) (US-18) son la ' +
        'ubicación del negocio, el pin del mapa público: van juntas, y mandar una sola da 400. ' +
        'Sin las claves la ubicación queda como está, y con las dos en null se borra. Si el ' +
        'negocio estaba rechazado (rejected), al editar vuelve a pending y limpia rejectionReason ' +
        'para una nueva revisión.',
      security: [{ sessionCookie: [] }],
      requestParams: { path: businessSlugParamsSchema },
      requestBody: { content: { 'application/json': { schema: updateBusinessBodySchema } } },
      responses: {
        '200': {
          description: 'Ficha actualizada, como la ve el dueño',
          content: { 'application/json': { schema: ownerBusinessSchema } },
        },
        '400': errorResponse(
          'Los datos no son válidos, no hay ningún dato para editar o el rubro no existe (VALIDATION_ERROR)',
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Los datos enviados no son válidos',
              details: [
                {
                  path: 'body.channels.whatsapp.value',
                  message:
                    'Tiene que ser un número en formato internacional, por ejemplo +5493794123456',
                },
              ],
            },
          },
        ),
        '401': errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
          error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
        }),
        '403': errorResponse('El negocio es de otro dueño (FORBIDDEN)', {
          error: { code: 'FORBIDDEN', message: 'El negocio es de otro dueño', details: [] },
        }),
        '404': errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
          error: {
            code: 'BUSINESS_NOT_FOUND',
            message: 'No se encontró el negocio',
            details: [],
          },
        }),
      },
    },
    delete: {
      tags: ['Panel del dueño'],
      summary: 'Elimina el negocio del dueño (baja lógica)',
      description:
        'Panel del dueño. Realiza una baja lógica (deletedAt) del negocio. Deja de aparecer en el ' +
        'directorio público, en la moderación y en /me/businesses, permitiendo al dueño crear un ' +
        'nuevo negocio.',
      security: [{ sessionCookie: [] }],
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '204': {
          description: 'Negocio eliminado',
        },
        '401': errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
          error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
        }),
        '403': errorResponse(
          'El negocio es de otro dueño o la cuenta no tiene rol de dueño (FORBIDDEN)',
          {
            error: { code: 'FORBIDDEN', message: 'El negocio es de otro dueño', details: [] },
          },
        ),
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
