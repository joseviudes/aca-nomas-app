import { z } from 'zod';
import {
  BUSINESS_STATES,
  CHANNEL_TYPES,
  LOCAL_TIME_PATTERN_SOURCE,
  MAX_DESCRIPTION_LENGTH,
  MAX_REVIEW_RATING,
  MAX_SEARCH_LENGTH,
  MIN_REVIEW_RATING,
  PAYMENT_METHODS,
  SLUG_PATTERN_SOURCE,
} from '../../../shared/contract/constants.js';
import { MAX_PAGE_SIZE, paginationQuerySchema } from '../../../shared/pagination/pagination.js';

export { BUSINESS_STATES, CHANNEL_TYPES, MAX_SEARCH_LENGTH, PAYMENT_METHODS };

export const paymentMethodsSchema = z
  .array(z.enum(PAYMENT_METHODS))
  .refine((methods) => new Set(methods).size === methods.length, {
    message: 'Los medios de pago no se pueden repetir',
  });

export type { PaymentMethod } from '../../../shared/contract/constants.js';

// Estado actual del negocio (RN-01). Lo calcula isOpenNow (HT-01) y no se guarda en la base (D-22).
// Es la misma forma que devuelve isOpenNow, con los momentos en texto ISO en lugar de Date.

export const businessStatusSchema = z
  .object({
    state: z.enum(BUSINESS_STATES).meta({
      description: 'open: abierto · closed: cerrado · closed_today: hoy no abre · paused: pausado',
    }),
    // Momentos exactos en UTC (D-11): la próxima apertura puede caer otro día.
    closesAt: z.iso.datetime().nullable().meta({
      description: 'Cuándo cierra. Solo con state open; en el resto, null',
    }),
    nextOpeningAt: z.iso.datetime().nullable().meta({
      description: 'Cuándo vuelve a abrir. Con state open, o si no tiene turnos cargados, null',
    }),
  })
  .meta({ id: 'BusinessStatus' });

export type BusinessStatus = z.infer<typeof businessStatusSchema>;

// Ubicación de un negocio (US-07 y US-18): el pin del mapa. Rangos de latitud y longitud geográficas.
// Los usa el listado, la ficha del dueño y la edición (owner-business.schema.ts).
export const latitudeSchema = z.number().min(-90).max(90);
export const longitudeSchema = z.number().min(-180).max(180);

// Referencia de localidad en el listado y la ficha pública.
export const localityRefSchema = z.object({
  slug: z.string(),
  name: z.string(),
  province: z.string(),
});

// Lo que muestra la tarjeta del listado (US-01): nombre, rubro, estado y foto. El slug arma el
// enlace a la ficha (US-08). La distancia (US-06) solo se calcula si el visitante manda su ubicación.
export const businessListItemSchema = z
  .object({
    slug: z.string(),
    name: z.string(),
    category: z.object({ slug: z.string(), name: z.string() }),
    locality: localityRefSchema,
    // La base guarda la clave de la foto y el adaptador de almacenamiento arma la URL (D-14).
    // Hasta US-19 no hay almacenamiento, así que viene siempre en null.
    photoUrl: z.url().nullable(),
    status: businessStatusSchema,
    // US-07: el pin del negocio en el mapa. Van juntas: las dos con valor o las dos en null (D-69).
    // No confundir con lat y lng de la consulta, que son la ubicación del visitante.
    lat: latitudeSchema.nullable().meta({
      description: 'Latitud del negocio, de -90 a 90. null si el dueño no marcó su ubicación',
    }),
    lng: longitudeSchema.nullable().meta({
      description: 'Longitud del negocio, de -180 a 180. null si el dueño no marcó su ubicación',
    }),
    // US-06: la calcula el backend para que la web y el panel no repitan la fórmula (D-57).
    distanceMeters: z.number().int().min(0).nullable().meta({
      description:
        'Distancia en línea recta, en metros, desde la ubicación del visitante. null si no mandó lat y lng, o si el negocio no tiene coordenadas',
    }),
    distanceFormatted: z.string().nullable().meta({
      description:
        'La misma distancia lista para mostrar: "350 m" por debajo de 1 km y "1,2 km" desde 1 km. null cuando distanceMeters es null',
    }),
    offersDelivery: z.boolean().meta({ description: 'Si hace entregas a domicilio' }),
    ratingAverage: z.number().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).nullable().meta({
      description: 'Promedio de calificaciones redondeado a 1 decimal, o null si no tiene reseñas',
    }),
    ratingCount: z
      .number()
      .int()
      .min(0)
      .meta({ description: 'Cantidad total de calificaciones recibidas' }),
  })
  .meta({ id: 'BusinessListItem' });

export type BusinessListItem = z.infer<typeof businessListItemSchema>;

// Mismo formato que los slugs del seed: minúsculas, números y guiones (panaderia, mercado-central).
const SLUG_PATTERN = new RegExp(SLUG_PATTERN_SOURCE);

// Un parámetro vacío o con solo espacios cuenta como ausente: el formulario de la web puede mandar
// ?q= o ?category= al borrar el campo, y z.coerce convertiría ?lat= en 0, un punto válido del mapa.
function optionalParam<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }, schema.optional());
}

// Como en la base (D-22): una coordenada sola no sirve para calcular la distancia.
function requireLatLngTogether(
  { lat, lng }: { lat?: number | undefined; lng?: number | undefined },
  ctx: z.core.$RefinementCtx,
): void {
  if ((lat === undefined) === (lng === undefined)) return;
  ctx.addIssue({
    code: 'custom',
    path: [lat === undefined ? 'lat' : 'lng'],
    message: 'lat y lng van juntas',
  });
}

// Filtros del listado, ya validados y normalizados. Los que el repositorio todavía no aplica no
// entran en la ruta: publicarlos haría que ?openNow=true devuelva todos los negocios sin avisar.
// Cada historia suma su campo a businessListQuerySchema cuando lo aplica, como q (US-02),
// category (US-03) y lat y lng (US-06).
export const businessListFiltersSchema = z
  .object({
    // US-02: busca en nombre y descripción. Las mayúsculas y las tildes las resuelve el repositorio.
    q: optionalParam(z.string().max(MAX_SEARCH_LENGTH)),
    // US-03: slug del rubro. Un rubro que no existe devuelve una lista vacía, no un error.
    category: optionalParam(
      z.string().toLowerCase().regex(SLUG_PATTERN, {
        message: 'Tiene que ser el slug de un rubro, por ejemplo panaderia',
      }),
    ),
    // Slug de la localidad (de GET /api/localities). Una localidad que no existe devuelve lista vacía.
    locality: optionalParam(
      z.string().toLowerCase().regex(SLUG_PATTERN, {
        message: 'Tiene que ser el slug de una localidad, por ejemplo mantilla',
      }),
    ),
    // US-04: solo "true" o "false". z.coerce.boolean convertiría "false" en true.
    openNow: optionalParam(
      z.stringbool({ truthy: ['true'], falsy: ['false'], error: 'Tiene que ser true o false' }),
    ),
    // US-06: ubicación del visitante, para la distancia y el orden por cercanía (US-05).
    lat: optionalParam(z.coerce.number().min(-90).max(90)),
    lng: optionalParam(z.coerce.number().min(-180).max(180)),
  })
  .superRefine(requireLatLngTogether);

export type BusinessListFilters = z.infer<typeof businessListFiltersSchema>;

// Consulta del listado: page y limit (US-01), con 20 por página por defecto, y los filtros de
// businessListFiltersSchema que ya aplica el listado: q (US-02), category (US-03), openNow (US-04)
// y lat y lng (US-05 y US-06), que ordenan por cercanía y suman la distancia a cada negocio.
export const businessListQuerySchema = paginationQuerySchema
  .extend({
    q: businessListFiltersSchema.shape.q,
    category: businessListFiltersSchema.shape.category,
    locality: businessListFiltersSchema.shape.locality,
    openNow: businessListFiltersSchema.shape.openNow,
    lat: businessListFiltersSchema.shape.lat,
    lng: businessListFiltersSchema.shape.lng,
  })
  .superRefine(requireLatLngTogether);

export type BusinessListQuery = z.infer<typeof businessListQuerySchema>;

// Lista paginada (D-25): { data, page, limit, total }.
export const businessListResponseSchema = z
  .object({
    data: z.array(businessListItemSchema),
    page: z.number().int().min(1),
    limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
    total: z.number().int().min(0).meta({ description: 'Negocios que cumplen los filtros' }),
  })
  .meta({
    id: 'BusinessListResponse',
    // Lo que devuelve ?page=3&limit=2 con el seed un martes a las 10:00 de Mantilla (13:00 UTC),
    // sin lat y lng: la ferretería está en pausa y el kiosco, abierto hasta las 23:30 (02:30 UTC
    // del miércoles). Con lat y lng, el kiosco va primero y cada negocio trae su distancia.
    example: {
      data: [
        {
          slug: 'ferreteria-el-tornillo',
          name: 'Ferretería El Tornillo',
          category: { slug: 'ferreteria', name: 'Ferretería' },
          locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
          photoUrl: null,
          status: { state: 'paused', closesAt: null, nextOpeningAt: null },
          lat: -28.7597,
          lng: -58.6555,
          distanceMeters: null,
          distanceFormatted: null,
          offersDelivery: false,
          ratingAverage: null,
          ratingCount: 0,
        },
        {
          slug: 'kiosco-la-esquina',
          name: 'Kiosco La Esquina',
          category: { slug: 'kiosco', name: 'Kiosco' },
          locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
          photoUrl: null,
          status: { state: 'open', closesAt: '2026-11-18T02:30:00.000Z', nextOpeningAt: null },
          lat: -28.7523,
          lng: -58.662,
          distanceMeters: null,
          distanceFormatted: null,
          offersDelivery: true,
          ratingAverage: 4.5,
          ratingCount: 2,
        },
      ],
      page: 3,
      limit: 2,
      total: 10,
    },
  });

export type BusinessListResponse = z.infer<typeof businessListResponseSchema>;

// Parámetro de GET /api/businesses/:slug (US-08). El slug identifica al negocio y nunca cambia (RN-05).
// No se valida el formato: un slug mal escrito es un negocio que no existe, y la web muestra su
// página 404 (RF-08). Con un 400 tendría que tratar dos respuestas distintas para el mismo caso.
export const businessSlugParamsSchema = z.object({
  slug: z.string(),
});

export type BusinessSlugParams = z.infer<typeof businessSlugParamsSchema>;

// Hora local de la localidad en `HH:mm` (D-11). Un turno cuyo fin es menor o igual al inicio cruza
// la medianoche (RN-02): 19:00–01:00 cierra a la 1:00 del día siguiente.
const localTimeSchema = z.string().regex(new RegExp(LOCAL_TIME_PATTERN_SOURCE), {
  message: 'Tiene que ser una hora HH:mm, por ejemplo 08:30',
});

export const shiftSchema = z
  .object({ opensAt: localTimeSchema, closesAt: localTimeSchema })
  .meta({ id: 'Shift' });

export const dayScheduleSchema = z
  .object({
    // 1 es lunes y 7 es domingo, como en la base.
    dayOfWeek: z.number().int().min(1).max(7),
    // Ordenados por hora de inicio. Vacío si ese día no abre.
    shifts: z.array(shiftSchema),
  })
  .meta({ id: 'DaySchedule' });

// Horario semanal para mostrar en la ficha (US-09). Las horas son locales de la localidad, no UTC:
// el visitante ve el horario tal como lo vive el negocio. El estado de ahora sale de `status`.
export const weeklyScheduleSchema = z
  .object({
    timezone: z.string().meta({ description: 'Zona horaria IANA de la localidad (D-12)' }),
    today: z.number().int().min(1).max(7).meta({
      description:
        'Día de la semana de hoy en la localidad (1 lunes a 7 domingo), para marcar "Hoy"',
    }),
    days: z.array(dayScheduleSchema).length(7).meta({
      description: 'Siempre 7 días, de lunes (1) a domingo (7), aunque no tengan turnos',
    }),
  })
  .meta({ id: 'WeeklySchedule' });

export type WeeklySchedule = z.infer<typeof weeklyScheduleSchema>;

// Canal de contacto que el dueño dejó visible (US-16). Los ocultos no salen de la API pública (RN-06),
// así que acá no hay interruptor: todo canal de la lista se muestra.
export const publicContactChannelSchema = z
  .object({
    type: z.enum(CHANNEL_TYPES),
    value: z.string().meta({
      description:
        'Para mostrar. whatsapp: número en formato internacional con + (+5493794123456) · instagram: usuario sin @',
    }),
    // US-10 (D-67): lo arma el backend para que la web y el panel no repitan las reglas de cada
    // canal (D-57). La web lo usa tal cual en el botón.
    url: z.url().meta({
      description:
        'Enlace del botón. whatsapp: https://wa.me/<número sin +> con un mensaje inicial · instagram: https://www.instagram.com/<usuario>',
    }),
  })
  .meta({ id: 'ContactChannel' });

export type PublicContactChannel = z.infer<typeof publicContactChannelSchema>;

// Ficha pública de un negocio (US-08, US-09, US-16 y US-17). Un recurso va sin envoltorio (D-25).
export const businessDetailSchema = z
  .object({
    slug: z.string(),
    name: z.string(),
    description: z
      .string()
      .max(MAX_DESCRIPTION_LENGTH)
      .nullable()
      .meta({ description: `Hasta ${MAX_DESCRIPTION_LENGTH} caracteres (RF-16)` }),
    category: z.object({ slug: z.string(), name: z.string() }),
    locality: localityRefSchema,
    // Como en el listado: hasta US-19 no hay almacenamiento, así que viene siempre en null (D-14).
    photoUrl: z.url().nullable(),
    // Mismo cálculo que en el listado (RN-01): con closesAt si está abierto y nextOpeningAt si no.
    status: businessStatusSchema,
    schedule: weeklyScheduleSchema,
    channels: z.array(publicContactChannelSchema).meta({
      description: 'Solo los canales que el dueño dejó visibles (US-16). Vacía si no hay ninguno',
    }),
    // "Cómo llegar" no es un canal: no lo carga el dueño ni tiene interruptor, sale de la ubicación.
    directionsUrl: z.url().nullable().meta({
      description:
        'Enlace de "Cómo llegar" (US-10): Google Maps con las coordenadas del negocio como destino. null si el negocio no tiene ubicación cargada (US-18)',
    }),
    paymentMethods: paymentMethodsSchema.meta({
      description: 'Medios de pago que acepta (US-17). Vacía si no cargó ninguno',
    }),
    offersDelivery: z.boolean().meta({ description: 'Si hace entregas a domicilio (US-17)' }),
    ratingAverage: z.number().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).nullable().meta({
      description: 'Promedio de calificaciones redondeado a 1 decimal, o null si no tiene reseñas',
    }),
    ratingCount: z
      .number()
      .int()
      .min(0)
      .meta({ description: 'Cantidad total de calificaciones recibidas' }),
  })
  .meta({
    id: 'BusinessDetail',
    // Lo que devuelve /businesses/panaderia-la-espiga con el seed un martes a las 10:00 de Mantilla
    // (13:00 UTC): abierta hasta las 20:00 (23:00 UTC), de lunes a viernes, y los sábados hasta las 13:00.
    example: {
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero, facturas y tortas por encargo.',
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      status: { state: 'open', closesAt: '2026-11-17T23:00:00.000Z', nextOpeningAt: null },
      schedule: {
        timezone: 'America/Argentina/Buenos_Aires',
        today: 2,
        days: [
          { dayOfWeek: 1, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
          { dayOfWeek: 2, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
          { dayOfWeek: 3, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
          { dayOfWeek: 4, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
          { dayOfWeek: 5, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
          { dayOfWeek: 6, shifts: [{ opensAt: '09:00', closesAt: '13:00' }] },
          { dayOfWeek: 7, shifts: [] },
        ],
      },
      channels: [
        {
          type: 'whatsapp',
          value: '+5493794123456',
          url: 'https://wa.me/5493794123456?text=Hola%2C%20vi%20tu%20negocio%20en%20Ac%C3%A1N%C3%B3mas%20y%20quiero%20hacerte%20una%20consulta.',
        },
        {
          type: 'instagram',
          value: 'laespiga.ctes',
          url: 'https://www.instagram.com/laespiga.ctes',
        },
      ],
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: true,
      ratingAverage: 4.5,
      ratingCount: 2,
    },
  });

export type BusinessDetail = z.infer<typeof businessDetailSchema>;
