import type { BusinessDetail, DaySchedule, Shift } from '../schemas/business-detail.schema';
import type {
  BusinessListItem,
  BusinessListResponse,
  BusinessState,
} from '../schemas/business-list.schema';
import type { CategoryListResponse } from '../schemas/category-list.schema';
import type { Locality, LocalityListResponse } from '../schemas/locality-list.schema';

// Datos de ejemplo con la forma del contrato (D-40). La web ya usa la API: quedan solo para las
// pruebas. Nombres inventados; los rubros son los del seed. En el listado, el estado es una muestra
// fija que cubre open, closed, closed_today y paused.
const CATEGORIES = {
  panaderia: 'Panadería',
  almacen: 'Almacén',
  farmacia: 'Farmacia',
  rotiseria: 'Rotisería',
  kiosco: 'Kiosco',
  ferreteria: 'Ferretería',
  verduleria: 'Verdulería',
  peluqueria: 'Peluquería',
  cafeteria: 'Cafetería',
  bicicleteria: 'Bicicletería',
} as const;

type CategorySlug = keyof typeof CATEGORIES;

const LOCALITIES: Record<
  string,
  { slug: string; name: string; province: string; lat: number; lng: number }
> = {
  mantilla: {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    lat: -28.7514,
    lng: -58.6531,
  },
  goya: {
    slug: 'goya',
    name: 'Goya',
    province: 'Corrientes',
    lat: -29.1407,
    lng: -59.2626,
  },
  resistencia: {
    slug: 'resistencia',
    name: 'Resistencia',
    province: 'Chaco',
    lat: -27.4514,
    lng: -58.9867,
  },
};

const GOYA_BUSINESSES = new Set(['ferreteria-tuerca-y-clavo', 'kiosco-la-parada']);

// GET /categories con ?limit=100: todos los rubros en una página, ordenados por nombre como la API.
export function categoryListFixture(): CategoryListResponse {
  const data = Object.entries(CATEGORIES)
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return { data, page: 1, limit: 100, total: data.length };
}

// GET /localities con ?limit=100: localidades ordenadas por provincia y nombre, con cantidad de
// negocios activos (no pausados), igual que la API.
export function localityListFixture(): LocalityListResponse {
  const counts = new Map<string, number>();
  for (const item of businessListItemsFixture) {
    if (item.status.state !== 'paused') {
      counts.set(item.locality.slug, (counts.get(item.locality.slug) ?? 0) + 1);
    }
  }

  const data: Locality[] = Object.values(LOCALITIES)
    .map((locality) => ({
      ...locality,
      businessCount: counts.get(locality.slug) ?? 0,
    }))
    .sort(
      (a, b) => a.province.localeCompare(b.province, 'es') || a.name.localeCompare(b.name, 'es'),
    );

  return { data, page: 1, limit: 100, total: data.length };
}

const BUSINESSES: Array<
  [slug: string, name: string, category: CategorySlug, state?: BusinessState]
> = [
  ['almacen-el-colibri', 'Almacén El Colibrí', 'almacen', 'open'],
  ['almacen-dona-rosa', 'Almacén Doña Rosa', 'almacen', 'paused'],
  ['bicicleteria-pedal-norte', 'Bicicletería Pedal Norte', 'bicicleteria'],
  ['cafe-la-galeria', 'Café La Galería', 'cafeteria', 'open'],
  ['cafeteria-el-molino', 'Cafetería El Molino', 'cafeteria'],
  ['farmacia-san-jose', 'Farmacia San José', 'farmacia', 'open'],
  ['farmacia-plaza', 'Farmacia Plaza', 'farmacia'],
  ['ferreteria-la-llave', 'Ferretería La Llave', 'ferreteria', 'paused'],
  ['ferreteria-tuerca-y-clavo', 'Ferretería Tuerca y Clavo', 'ferreteria'],
  ['kiosco-el-recreo', 'Kiosco El Recreo', 'kiosco', 'open'],
  ['kiosco-24', 'Kiosco 24', 'kiosco', 'open'],
  ['kiosco-la-parada', 'Kiosco La Parada', 'kiosco', 'paused'],
  ['panaderia-el-horno', 'Panadería El Horno', 'panaderia', 'open'],
  ['panaderia-trigo-dorado', 'Panadería Trigo Dorado', 'panaderia'],
  ['panaderia-la-medialuna', 'Panadería La Medialuna', 'panaderia', 'closed_today'],
  ['peluqueria-tijeras', 'Peluquería Tijeras', 'peluqueria', 'closed_today'],
  ['peluqueria-nuevo-look', 'Peluquería Nuevo Look', 'peluqueria', 'paused'],
  ['rotiseria-la-brasa', 'Rotisería La Brasa', 'rotiseria'],
  ['rotiseria-sabores', 'Rotisería Sabores', 'rotiseria', 'open'],
  ['rotiseria-el-patio', 'Rotisería El Patio', 'rotiseria'],
  ['verduleria-la-huerta', 'Verdulería La Huerta', 'verduleria'],
  ['verduleria-el-limonero', 'Verdulería El Limonero', 'verduleria'],
  ['verduleria-campo-fresco', 'Verdulería Campo Fresco', 'verduleria', 'paused'],
  ['almacen-la-esquinita', 'Almacén La Esquinita', 'almacen'],
  ['cafe-de-la-estacion', 'Café de la Estación', 'cafeteria'],
];

// Descripción de algunos negocios, para imitar que la API también busca en ella (US-02, D-55).
// El ítem del listado no la trae: queda solo acá adentro.
const DESCRIPTIONS: Partial<Record<string, string>> = {
  'panaderia-el-horno': 'Pan casero, facturas y tortas por encargo.',
  'kiosco-24': 'Golosinas, bebidas y cargas de celular a toda hora.',
  'rotiseria-sabores': 'Empanadas, pollo al spiedo y minutas para llevar.',
};

// Algunos negocios sin ubicación cargada para probar que el mapa los omite sin fallar (US-07).
const WITHOUT_COORDS = new Set(['bicicleteria-pedal-norte', 'almacen-la-esquinita']);

const businessListItemsFixture: BusinessListItem[] = BUSINESSES.map(
  ([slug, name, category, state = 'closed'], index) => {
    const hasCoords = !WITHOUT_COORDS.has(slug);
    const localityRef = GOYA_BUSINESSES.has(slug) ? LOCALITIES.goya : LOCALITIES.mantilla;
    // Coordenadas de ejemplo alrededor de la localidad de referencia.
    const lat = hasCoords
      ? Number((localityRef.lat + ((index % 5) - 2) * 0.0012).toFixed(4))
      : null;
    const lng = hasCoords
      ? Number((localityRef.lng + (Math.floor(index / 5) - 2) * 0.0014).toFixed(4))
      : null;

    return {
      slug,
      name,
      category: { slug: category, name: CATEGORIES[category] },
      locality: {
        slug: localityRef.slug,
        name: localityRef.name,
        province: localityRef.province,
      },
      photoUrl: null,
      status: {
        state,
        closesAt: state === 'open' ? '2026-11-17T23:00:00.000Z' : null,
        nextOpeningAt: null,
      },
      lat,
      lng,
      distanceMeters: null,
      distanceFormatted: null,
      ratingAverage: null,
      ratingCount: 0,
    };
  },
);

// Como unaccent de PostgreSQL (D-55): sin mayúsculas ni tildes, y la ñ pasa a n.
function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

// Igual que la API: el texto escrito tal cual, en cualquier parte del nombre o de la descripción.
function matchesSearch({ slug, name }: BusinessListItem, search: string): boolean {
  const text = normalizeText(search);
  return [name, DESCRIPTIONS[slug] ?? ''].some((field) => normalizeText(field).includes(text));
}

// Igual que la API: una página fuera de rango, un rubro que no existe o una búsqueda sin
// coincidencias devuelven data vacía, no un error. Con filtros combinados, total cuenta solo los
// negocios que cumplen todos.
export function businessListFixture({
  page,
  limit,
  category,
  locality,
  search,
  openNow,
}: {
  page: number;
  limit: number;
  category?: string;
  locality?: string;
  search?: string;
  openNow?: boolean;
}): BusinessListResponse {
  const items = businessListItemsFixture.filter(
    (business) =>
      (!category || business.category.slug === category) &&
      (!locality || business.locality.slug === locality) &&
      (!search || matchesSearch(business, search)) &&
      (!openNow || business.status.state === 'open'),
  );
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    page,
    limit,
    total: items.length,
  };
}

const TIME_ZONE = 'America/Argentina/Buenos_Aires';

// Arma los 7 días de lunes a domingo; el día que no aparece queda sin turnos (no abre).
function week(shiftsByDay: Partial<Record<DaySchedule['dayOfWeek'], Shift[]>>): DaySchedule[] {
  return [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
    dayOfWeek,
    shifts: shiftsByDay[dayOfWeek] ?? [],
  }));
}

const PANADERIA_WEEKDAY: Shift[] = [{ opensAt: '08:00', closesAt: '20:00' }];
const KIOSCO_NIGHT: Shift[] = [{ opensAt: '19:00', closesAt: '01:00' }];
const PELUQUERIA_SPLIT: Shift[] = [
  { opensAt: '09:00', closesAt: '13:00' },
  { opensAt: '16:00', closesAt: '20:00' },
];
const VERDULERIA_MORNING: Shift[] = [{ opensAt: '08:00', closesAt: '13:00' }];

// Fichas (GET /businesses/:slug), todas un martes a las 10:00 de Mantilla (13:00 UTC), como el
// ejemplo de Swagger. Cubren los casos de horario que la ficha muestra distinto:
// - la panadería es el ejemplo de Swagger: abierta, con un domingo sin turnos;
// - el kiosco, sin descripción y cerrado, tiene un turno que cruza la medianoche (19:00–01:00);
// - la peluquería marcó "hoy no abro" y tiene turno partido;
// - la verdulería está en pausa y conserva su horario.
const businessDetailsFixture: BusinessDetail[] = [
  {
    slug: 'panaderia-la-espiga',
    name: 'Panadería La Espiga',
    description: 'Pan casero, facturas y tortas por encargo.',
    category: { slug: 'panaderia', name: CATEGORIES.panaderia },
    locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    photoUrl: null,
    status: { state: 'open', closesAt: '2026-11-17T23:00:00.000Z', nextOpeningAt: null },
    schedule: {
      timezone: TIME_ZONE,
      today: 2,
      days: week({
        1: PANADERIA_WEEKDAY,
        2: PANADERIA_WEEKDAY,
        3: PANADERIA_WEEKDAY,
        4: PANADERIA_WEEKDAY,
        5: PANADERIA_WEEKDAY,
        6: [{ opensAt: '09:00', closesAt: '13:00' }],
      }),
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
    ratingAverage: null,
    ratingCount: 0,
  },
  {
    slug: 'kiosco-el-recreo',
    name: 'Kiosco El Recreo',
    description: null,
    category: { slug: 'kiosco', name: CATEGORIES.kiosco },
    locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    photoUrl: null,
    status: { state: 'closed', closesAt: null, nextOpeningAt: '2026-11-17T22:00:00.000Z' },
    schedule: {
      timezone: TIME_ZONE,
      today: 2,
      days: week({
        1: KIOSCO_NIGHT,
        2: KIOSCO_NIGHT,
        3: KIOSCO_NIGHT,
        4: KIOSCO_NIGHT,
        5: KIOSCO_NIGHT,
        6: KIOSCO_NIGHT,
        7: KIOSCO_NIGHT,
      }),
    },
    channels: [
      {
        type: 'whatsapp',
        value: '+5493794000002',
        url: 'https://wa.me/5493794000002?text=Hola%2C%20vi%20tu%20negocio%20en%20Ac%C3%A1N%C3%B3mas%20y%20quiero%20hacerte%20una%20consulta.',
      },
    ],
    directionsUrl: null,
    paymentMethods: ['cash', 'mercado_pago'],
    offersDelivery: false,
    ratingAverage: null,
    ratingCount: 0,
  },
  {
    slug: 'peluqueria-tijeras',
    name: 'Peluquería Tijeras',
    description: 'Cortes, color y peinados.',
    category: { slug: 'peluqueria', name: CATEGORIES.peluqueria },
    locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    photoUrl: null,
    status: { state: 'closed_today', closesAt: null, nextOpeningAt: '2026-11-18T12:00:00.000Z' },
    schedule: {
      timezone: TIME_ZONE,
      today: 2,
      days: week({
        2: PELUQUERIA_SPLIT,
        3: PELUQUERIA_SPLIT,
        4: PELUQUERIA_SPLIT,
        5: PELUQUERIA_SPLIT,
        6: PELUQUERIA_SPLIT,
      }),
    },
    channels: [
      {
        type: 'instagram',
        value: 'peluqueriatijeras',
        url: 'https://www.instagram.com/peluqueriatijeras',
      },
    ],
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=-28.7512,-58.6541',
    paymentMethods: ['cash', 'card'],
    offersDelivery: false,
    ratingAverage: null,
    ratingCount: 0,
  },
  {
    slug: 'verduleria-campo-fresco',
    name: 'Verdulería Campo Fresco',
    description: null,
    category: { slug: 'verduleria', name: CATEGORIES.verduleria },
    locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    photoUrl: null,
    status: { state: 'paused', closesAt: null, nextOpeningAt: null },
    schedule: {
      timezone: TIME_ZONE,
      today: 2,
      days: week({
        1: VERDULERIA_MORNING,
        2: VERDULERIA_MORNING,
        3: VERDULERIA_MORNING,
        4: VERDULERIA_MORNING,
        5: VERDULERIA_MORNING,
        6: VERDULERIA_MORNING,
      }),
    },
    channels: [],
    directionsUrl: null,
    paymentMethods: [],
    offersDelivery: false,
    ratingAverage: null,
    ratingCount: 0,
  },
];

// undefined es un negocio que no existe: la API responde 404.
export function businessDetailFixture(slug: string): BusinessDetail | undefined {
  return businessDetailsFixture.find((business) => business.slug === slug);
}
