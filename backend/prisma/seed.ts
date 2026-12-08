// Datos ficticios para desarrollo. Se corre con `npm run db:seed` y se puede repetir:
// borra todo y vuelve a cargar, así la base siempre queda igual.
// Cada negocio cubre un caso que el código tiene que resolver (turno partido, medianoche, pausa…).

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { env } from '../src/config/env.js';
import type { Prisma } from '../src/generated/prisma/client.js';
import { prisma } from '../src/infrastructure/database/prisma.js';
import { LocalStorageService } from '../src/infrastructure/storage/local-storage.service.js';
import { SupabaseStorageService } from '../src/infrastructure/storage/supabase-storage.service.js';
import {
  paymentMethodsSchema,
  type PaymentMethod,
} from '../src/modules/businesses/schemas/business.schema.js';
import { assertValidTimezone } from '../src/modules/opening-hours/domain/invalid-timezone.error.js';
import type { StorageService } from '../src/shared/ports/storage.service.js';

// Contraseña de todas las cuentas del seed. Es pública a propósito: solo existe en la base local.
const SEED_PASSWORD = 'acanomas123';

// Los tipos TIME de PostgreSQL llegan a Prisma como Date: solo importa la hora.
const time = (hhmm: string): Date => new Date(`1970-01-01T${hhmm}:00Z`);

type Shift = [opensAt: string, closesAt: string];

// days: 1 es lunes y 7 es domingo. El turno pertenece al día en que empieza (RN-02).
function shifts(
  days: number[],
  ...ranges: Shift[]
): Prisma.OpeningHourCreateWithoutBusinessInput[] {
  return days.flatMap((dayOfWeek) =>
    ranges.map(([opensAt, closesAt]) => ({
      dayOfWeek,
      opensAt: time(opensAt),
      closesAt: time(closesAt),
    })),
  );
}

const MON_TO_FRI = [1, 2, 3, 4, 5];
const MON_TO_SAT = [1, 2, 3, 4, 5, 6];
const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];

const LOCALITIES = [
  // Mantilla va primera para que siga siendo la localidad más antigua (D-65).
  {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    latitude: -28.7514,
    longitude: -58.6531,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'corrientes-capital',
    name: 'Corrientes Capital',
    province: 'Corrientes',
    latitude: -27.4692,
    longitude: -58.8306,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'goya',
    name: 'Goya',
    province: 'Corrientes',
    latitude: -29.1444,
    longitude: -59.265,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'bella-vista',
    name: 'Bella Vista',
    province: 'Corrientes',
    latitude: -28.5082,
    longitude: -59.0445,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'mercedes',
    name: 'Mercedes',
    province: 'Corrientes',
    latitude: -29.1842,
    longitude: -58.0752,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'paso-de-los-libres',
    name: 'Paso de los Libres',
    province: 'Corrientes',
    latitude: -29.7125,
    longitude: -57.0877,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'curuzu-cuatia',
    name: 'Curuzú Cuatiá',
    province: 'Corrientes',
    latitude: -29.7917,
    longitude: -58.0546,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'santo-tome',
    name: 'Santo Tomé',
    province: 'Corrientes',
    latitude: -28.5494,
    longitude: -56.0408,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'esquina',
    name: 'Esquina',
    province: 'Corrientes',
    latitude: -30.0144,
    longitude: -59.5272,
    timezone: 'America/Argentina/Buenos_Aires',
  },
  {
    slug: 'empedrado',
    name: 'Empedrado',
    province: 'Corrientes',
    latitude: -27.9517,
    longitude: -58.8069,
    timezone: 'America/Argentina/Buenos_Aires',
  },
] as const;

type LocalitySlug = (typeof LOCALITIES)[number]['slug'];

const CATEGORIES = [
  { name: 'Panadería', slug: 'panaderia' },
  { name: 'Almacén', slug: 'almacen' },
  { name: 'Farmacia', slug: 'farmacia' },
  { name: 'Rotisería', slug: 'rotiseria' },
  { name: 'Kiosco', slug: 'kiosco' },
  { name: 'Ferretería', slug: 'ferreteria' },
  { name: 'Verdulería', slug: 'verduleria' },
  { name: 'Peluquería', slug: 'peluqueria' },
  { name: 'Cafetería', slug: 'cafeteria' },
  { name: 'Bicicletería', slug: 'bicicleteria' },
] as const;

type CategorySlug = (typeof CATEGORIES)[number]['slug'];

interface SeedBusiness {
  ownerName: string;
  locality: LocalitySlug;
  name: string;
  slug: string;
  category: CategorySlug;
  description?: string;
  coordinates?: [latitude: number, longitude: number];
  paymentMethods: PaymentMethod[];
  offersDelivery?: boolean;
  isPaused?: boolean;
  openingHours: Prisma.OpeningHourCreateWithoutBusinessInput[];
  contactChannels: Prisma.ContactChannelCreateWithoutBusinessInput[];
}

const LOCALITY_CENTERS = Object.fromEntries(
  LOCALITIES.map((locality) => [
    locality.slug,
    { latitude: locality.latitude, longitude: locality.longitude },
  ]),
) as Record<LocalitySlug, { latitude: number; longitude: number }>;

// Ubica un negocio a pocas cuadras del centro de su localidad: cada 0.001 grados son unos 110 m.
function near(
  locality: LocalitySlug,
  dLatitude: number,
  dLongitude: number,
): [latitude: number, longitude: number] {
  const center = LOCALITY_CENTERS[locality];
  const round = (value: number) => Math.round(value * 10000) / 10000;
  return [round(center.latitude + dLatitude), round(center.longitude + dLongitude)];
}

const BUSINESSES: SeedBusiness[] = [
  // --- Mantilla (owner1..owner10) ---
  {
    ownerName: 'María López',
    locality: 'mantilla',
    name: 'Panadería La Espiga',
    slug: 'panaderia-la-espiga',
    category: 'panaderia',
    description: 'Pan casero, facturas y tortas por encargo.',
    coordinates: near('mantilla', 0.0008, -0.0016),
    paymentMethods: ['cash', 'transfer'],
    // Caso: turno partido (mañana y tarde) y horario distinto el domingo.
    openingHours: [
      ...shifts(MON_TO_SAT, ['07:00', '13:00'], ['17:00', '21:00']),
      ...shifts([7], ['07:00', '12:00']),
    ],
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000001' },
      { type: 'instagram', value: 'laespiga.mantilla' },
    ],
  },
  {
    ownerName: 'Pedro Ramírez',
    locality: 'mantilla',
    name: 'Almacén Don Pedro',
    slug: 'almacen-don-pedro',
    category: 'almacen',
    description: 'Almacén de barrio con fiambrería y bebidas.',
    coordinates: near('mantilla', -0.0014, -0.0032),
    paymentMethods: ['cash', 'transfer', 'card', 'mercado_pago'],
    offersDelivery: true,
    // Caso: horario corrido todos los días.
    openingHours: shifts(EVERY_DAY, ['08:00', '22:00']),
    contactChannels: [{ type: 'whatsapp', value: '+5493777000002' }],
  },
  {
    ownerName: 'Carolina Fernández',
    locality: 'mantilla',
    name: 'Farmacia del Centro',
    slug: 'farmacia-del-centro',
    category: 'farmacia',
    description: 'Medicamentos, perfumería y obras sociales.',
    coordinates: near('mantilla', 0.0015, -0.0008),
    paymentMethods: ['cash', 'card', 'mercado_pago'],
    offersDelivery: true,
    // Caso: el sábado abre solo a la mañana y el domingo no abre.
    openingHours: [...shifts(MON_TO_FRI, ['08:00', '20:00']), ...shifts([6], ['09:00', '13:00'])],
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000003' },
      { type: 'instagram', value: 'farmaciadelcentro' },
    ],
  },
  {
    ownerName: 'Gustavo Morales',
    locality: 'mantilla',
    name: 'Rotisería El Fogón',
    slug: 'rotiseria-el-fogon',
    category: 'rotiseria',
    description: 'Empanadas, pizzas y minutas para llevar.',
    coordinates: near('mantilla', -0.0022, -0.0004),
    paymentMethods: ['cash', 'mercado_pago'],
    offersDelivery: true,
    // Caso: turno que cruza la medianoche (19:00 a 01:00) y el lunes cerrado.
    openingHours: shifts([2, 3, 4, 5, 6, 7], ['19:00', '01:00']),
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000004' },
      { type: 'instagram', value: 'elfogon.rotiseria' },
    ],
  },
  {
    ownerName: 'Valeria Sánchez',
    locality: 'mantilla',
    name: 'Kiosco La Esquina',
    slug: 'kiosco-la-esquina',
    category: 'kiosco',
    coordinates: near('mantilla', -0.0005, -0.0041),
    paymentMethods: ['cash', 'transfer'],
    // Caso: sin descripción y cierre con minutos (23:30).
    openingHours: shifts(EVERY_DAY, ['07:00', '23:30']),
    contactChannels: [{ type: 'whatsapp', value: '+5493777000005' }],
  },
  {
    ownerName: 'Jorge Acosta',
    locality: 'mantilla',
    name: 'Ferretería El Tornillo',
    slug: 'ferreteria-el-tornillo',
    category: 'ferreteria',
    description: 'Herramientas, pinturas y materiales eléctricos.',
    coordinates: near('mantilla', -0.0028, -0.0024),
    paymentMethods: ['cash', 'card'],
    // Caso: pausado por vacaciones (RN-01). Tiene horarios, pero se muestra cerrado.
    isPaused: true,
    openingHours: [
      ...shifts(MON_TO_FRI, ['08:00', '12:30'], ['16:00', '20:00']),
      ...shifts([6], ['08:00', '12:30']),
    ],
    contactChannels: [{ type: 'whatsapp', value: '+5493777000006' }],
  },
  {
    ownerName: 'Elena Romero',
    locality: 'mantilla',
    name: 'Verdulería Los Naranjos',
    slug: 'verduleria-los-naranjos',
    category: 'verduleria',
    description: 'Frutas y verduras frescas de productores de la zona.',
    coordinates: near('mantilla', 0.0021, -0.0036),
    paymentMethods: ['cash', 'transfer', 'mercado_pago'],
    offersDelivery: true,
    openingHours: shifts(MON_TO_SAT, ['07:30', '13:00'], ['17:00', '20:30']),
    // Caso: el WhatsApp está cargado pero oculto (RN-06): no sale en la API pública.
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000007', isPublic: false },
      { type: 'instagram', value: 'losnaranjos.verdu' },
    ],
  },
  {
    ownerName: 'Natalia Maidana',
    locality: 'mantilla',
    name: 'Peluquería Estilo',
    slug: 'peluqueria-estilo',
    category: 'peluqueria',
    description: 'Cortes, color y peinados. Atención con turno.',
    coordinates: near('mantilla', -0.0011, 0.0009),
    paymentMethods: ['cash', 'transfer'],
    openingHours: shifts([2, 3, 4, 5, 6], ['09:00', '19:00']),
    // Caso: solo Instagram, sin WhatsApp.
    contactChannels: [{ type: 'instagram', value: 'estilo.peluqueria' }],
  },
  {
    ownerName: 'Diego Cáceres',
    locality: 'mantilla',
    name: 'Café de la Estación',
    slug: 'cafe-de-la-estacion',
    category: 'cafeteria',
    description: 'Café de especialidad y meriendas frente a la plaza de la estación.',
    coordinates: near('mantilla', 0.0024, -0.0021),
    paymentMethods: ['cash', 'card', 'mercado_pago'],
    // Casos: cierre justo a la medianoche (00:00) de lunes a jueves, y pasada la medianoche
    // los viernes y sábados.
    openingHours: [
      ...shifts([1, 2, 3, 4], ['08:00', '00:00']),
      ...shifts([5, 6], ['08:00', '02:00']),
    ],
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000009' },
      { type: 'instagram', value: 'cafedelaestacion' },
    ],
  },
  {
    ownerName: 'Sebastián Ojeda',
    locality: 'mantilla',
    name: 'Bicicletería Rueda Libre',
    slug: 'bicicleteria-rueda-libre',
    category: 'bicicleteria',
    description: 'Reparación y repuestos de bicicletas.',
    paymentMethods: [],
    // Casos: sin horarios cargados (RN-03: cerrado todos los días), sin ubicación,
    // sin medios de pago y sin canales de contacto.
    openingHours: [],
    contactChannels: [],
  },

  // --- Corrientes Capital (owner11..owner14) ---
  {
    ownerName: 'Florencia Alarcón',
    locality: 'corrientes-capital',
    name: 'Café Costanera Sur',
    slug: 'cafe-costanera-sur',
    category: 'cafeteria',
    description: 'Desayunos, pastelería artesanal y café de filtro.',
    coordinates: near('corrientes-capital', -0.0083, -0.0246),
    paymentMethods: ['cash', 'card', 'mercado_pago'],
    openingHours: [...shifts(MON_TO_SAT, ['07:30', '21:00']), ...shifts([7], ['09:00', '20:00'])],
    contactChannels: [
      { type: 'whatsapp', value: '+5493794000011' },
      { type: 'instagram', value: 'cafecostanerasur' },
    ],
  },
  {
    ownerName: 'Ricardo Barrios',
    locality: 'corrientes-capital',
    name: 'Farmacia San Juan',
    slug: 'farmacia-san-juan',
    category: 'farmacia',
    description: 'Atención integral en medicamentos, perfumería y obras sociales.',
    coordinates: near('corrientes-capital', -0.0025, 0.0038),
    paymentMethods: ['cash', 'card', 'transfer', 'mercado_pago'],
    offersDelivery: true,
    openingHours: shifts(EVERY_DAY, ['08:00', '22:00']),
    contactChannels: [{ type: 'whatsapp', value: '+5493794000012' }],
  },
  {
    ownerName: 'Mónica Giménez',
    locality: 'corrientes-capital',
    name: 'Rotisería Sabores del Litoral',
    slug: 'rotiseria-sabores-del-litoral',
    category: 'rotiseria',
    description: 'Comida casera, empanadas y tartas al mediodía y noche.',
    coordinates: near('corrientes-capital', -0.0051, -0.0022),
    paymentMethods: ['cash', 'transfer', 'mercado_pago'],
    offersDelivery: true,
    openingHours: shifts(MON_TO_SAT, ['11:00', '15:00'], ['19:30', '23:30']),
    contactChannels: [
      { type: 'whatsapp', value: '+5493794000013' },
      { type: 'instagram', value: 'saboresdellitoral.ctes' },
    ],
  },
  {
    ownerName: 'Héctor Villanueva',
    locality: 'corrientes-capital',
    name: 'Ferretería Industrial Norte',
    slug: 'ferreteria-industrial-norte',
    category: 'ferreteria',
    description: 'Insumos de construcción, plomería y herramientas.',
    coordinates: near('corrientes-capital', -0.0012, 0.0156),
    paymentMethods: ['cash', 'card', 'transfer'],
    openingHours: [
      ...shifts(MON_TO_FRI, ['08:00', '12:30'], ['16:00', '20:00']),
      ...shifts([6], ['08:30', '13:00']),
    ],
    contactChannels: [{ type: 'whatsapp', value: '+5493794000014' }],
  },

  // --- Goya (owner15..owner17) ---
  {
    ownerName: 'Silvia Domínguez',
    locality: 'goya',
    name: 'Panadería Trigo Dorado',
    slug: 'panaderia-trigo-dorado',
    category: 'panaderia',
    description: 'Chipá recién horneado, pan francés y bizcochos.',
    coordinates: near('goya', 0.0019, -0.0034),
    paymentMethods: ['cash', 'transfer', 'mercado_pago'],
    openingHours: shifts(EVERY_DAY, ['06:30', '13:00'], ['17:00', '21:00']),
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000015' },
      { type: 'instagram', value: 'trigodorado.goya' },
    ],
  },
  {
    ownerName: 'Claudio Navarro',
    locality: 'goya',
    name: 'Almacén El Surubí',
    slug: 'almacen-el-surubi',
    category: 'almacen',
    description: 'Comestibles, bebidas frías y productos regionales.',
    coordinates: near('goya', -0.0038, 0.0027),
    paymentMethods: ['cash', 'mercado_pago'],
    offersDelivery: true,
    openingHours: shifts(MON_TO_SAT, ['08:00', '21:30']),
    contactChannels: [{ type: 'whatsapp', value: '+5493777000016' }],
  },
  {
    ownerName: 'Matías Duarte',
    locality: 'goya',
    name: 'Bicicletería Pedal del Paraná',
    slug: 'bicicleteria-pedal-del-parana',
    category: 'bicicleteria',
    description: 'Service integral, cubiertas y accesorios de ciclismo.',
    coordinates: near('goya', 0.0045, 0.0018),
    paymentMethods: ['cash', 'transfer'],
    // Caso: pausado en otra localidad para verificar que businessCount excluye pausados.
    isPaused: true,
    openingHours: shifts(MON_TO_FRI, ['09:00', '13:00'], ['17:00', '20:30']),
    contactChannels: [{ type: 'whatsapp', value: '+5493777000017' }],
  },

  // --- Bella Vista (owner18..owner20) ---
  {
    ownerName: 'Rosa Esquivel',
    locality: 'bella-vista',
    name: 'Verdulería La Naranja',
    slug: 'verduleria-la-naranja',
    category: 'verduleria',
    description: 'Cítricos de quinta, frutas de estación y verduras.',
    coordinates: near('bella-vista', 0.0024, -0.0019),
    paymentMethods: ['cash', 'transfer'],
    offersDelivery: true,
    openingHours: shifts(MON_TO_SAT, ['07:30', '13:00'], ['17:00', '20:30']),
    contactChannels: [
      { type: 'whatsapp', value: '+5493777000018' },
      { type: 'instagram', value: 'lanaranja.bellavista' },
    ],
  },
  {
    ownerName: 'Alejandro Sosa',
    locality: 'bella-vista',
    name: 'Kiosco Plaza Pedro Ferré',
    slug: 'kiosco-plaza-pedro-ferre',
    category: 'kiosco',
    description: 'Golosinas, cargas virtuales y bebidas frescas.',
    coordinates: near('bella-vista', 0.0005, -0.0006),
    paymentMethods: ['cash', 'mercado_pago'],
    openingHours: shifts(EVERY_DAY, ['08:00', '23:00']),
    contactChannels: [{ type: 'whatsapp', value: '+5493777000019' }],
  },
  {
    ownerName: 'Romina Paredes',
    locality: 'bella-vista',
    name: 'Peluquería Brisa del Río',
    slug: 'peluqueria-brisa-del-rio',
    category: 'peluqueria',
    description: 'Cortes unisex, barbería y tratamientos capilares.',
    coordinates: near('bella-vista', -0.0041, -0.0028),
    paymentMethods: ['cash', 'transfer', 'mercado_pago'],
    openingHours: shifts([2, 3, 4, 5, 6], ['09:00', '13:00'], ['16:30', '20:30']),
    contactChannels: [{ type: 'instagram', value: 'brisadelrio.pelu' }],
  },
];

const SEED_CUSTOMERS = [
  { email: 'customer1@example.com', name: 'Lucía Gómez' },
  { email: 'customer2@example.com', name: 'Martín Pereyra' },
  { email: 'customer3@example.com', name: 'Sofía Benítez' },
] as const;

type CustomerEmail = (typeof SEED_CUSTOMERS)[number]['email'];

interface SeedReview {
  businessSlug: string;
  customerEmail: CustomerEmail;
  rating: number;
  comment: string | null;
}

const REVIEWS: SeedReview[] = [
  {
    businessSlug: 'panaderia-la-espiga',
    customerEmail: 'customer1@example.com',
    rating: 5,
    comment: 'Excelente pan casero y muy buena atención.',
  },
  {
    businessSlug: 'panaderia-la-espiga',
    customerEmail: 'customer2@example.com',
    rating: 4,
    comment: 'Muy ricas las facturas, a veces hay fila a la mañana.',
  },
  {
    businessSlug: 'almacen-don-pedro',
    customerEmail: 'customer1@example.com',
    rating: 5,
    comment: 'Siempre encuentro de todo y llegan rápido con el envío.',
  },
  {
    businessSlug: 'almacen-don-pedro',
    customerEmail: 'customer2@example.com',
    rating: 4,
    comment: 'Buenos precios y horario amplio.',
  },
  {
    businessSlug: 'almacen-don-pedro',
    customerEmail: 'customer3@example.com',
    rating: 3,
    comment: null,
  },
  {
    businessSlug: 'farmacia-del-centro',
    customerEmail: 'customer2@example.com',
    rating: 5,
    comment: 'Muy atentos con las recetas de obra social.',
  },
  {
    businessSlug: 'rotiseria-el-fogon',
    customerEmail: 'customer1@example.com',
    rating: 4,
    comment: 'Las empanadas llegan calientes y bien rellenas.',
  },
  {
    businessSlug: 'rotiseria-el-fogon',
    customerEmail: 'customer3@example.com',
    rating: 2,
    comment: 'Demoró un poco el pedido el sábado por la noche.',
  },
  {
    businessSlug: 'cafe-costanera-sur',
    customerEmail: 'customer3@example.com',
    rating: 5,
    comment: 'Café de especialidad excelente y linda vista.',
  },
  {
    businessSlug: 'cafe-de-la-estacion',
    customerEmail: 'customer1@example.com',
    rating: 5,
    comment: 'Muy rico el café y súper tranquilo para merendar frente a la plaza.',
  },
  {
    businessSlug: 'cafe-de-la-estacion',
    customerEmail: 'customer3@example.com',
    rating: 4,
    comment: null,
  },
  {
    businessSlug: 'verduleria-los-naranjos',
    customerEmail: 'customer2@example.com',
    rating: 5,
    comment: 'Fruta siempre fresca y buena atención.',
  },
  {
    businessSlug: 'kiosco-la-esquina',
    customerEmail: 'customer3@example.com',
    rating: 4,
    comment: null,
  },
  {
    businessSlug: 'rotiseria-sabores-del-litoral',
    customerEmail: 'customer1@example.com',
    rating: 5,
    comment: 'Las tartas caseras del mediodía son un diez.',
  },
  {
    businessSlug: 'farmacia-san-juan',
    customerEmail: 'customer2@example.com',
    rating: 4,
    comment: 'Rápida atención y aceptan varias obras sociales.',
  },
  {
    businessSlug: 'panaderia-trigo-dorado',
    customerEmail: 'customer2@example.com',
    rating: 5,
    comment: 'El chipá recién salido del horno es imperdible.',
  },
  {
    businessSlug: 'panaderia-trigo-dorado',
    customerEmail: 'customer3@example.com',
    rating: 5,
    comment: 'Muy buenos bizcochos y pan francés.',
  },
  {
    businessSlug: 'verduleria-la-naranja',
    customerEmail: 'customer1@example.com',
    rating: 4,
    comment: 'Excelentes naranjas de quinta y precios accesibles.',
  },
];

const CUSTOMER1_FAVORITES = [
  'panaderia-la-espiga',
  'almacen-don-pedro',
  'cafe-de-la-estacion',
] as const;

const SEED_ASSETS_DIR = fileURLToPath(new URL('./seed-assets', import.meta.url));

function createSeedStorage(): StorageService {
  return env.STORAGE.driver === 'supabase'
    ? new SupabaseStorageService({
        url: env.STORAGE.url,
        serviceRoleKey: env.STORAGE.serviceRoleKey,
        bucket: env.STORAGE.bucket,
      })
    : new LocalStorageService(env.STORAGE);
}

async function uploadSeedPhotos(storage: StorageService): Promise<Map<string, string>> {
  const entries = await Promise.all(
    BUSINESSES.map(async (business) => {
      const key = `businesses/${business.slug}/seed.webp`;
      const body = await readFile(join(SEED_ASSETS_DIR, `${business.slug}.webp`));
      await storage.upload({ key, body, contentType: 'image/webp' });
      return [business.slug, key] as const;
    }),
  );
  return new Map(entries);
}

async function main(): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('El seed carga datos ficticios: no se corre en producción.');
  }

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);
  const photoKeys = await uploadSeedPhotos(createSeedStorage());

  await prisma.$transaction(
    async (tx) => {
      // Orden inverso a las dependencias: los turnos, canales, favoritos y reseñas se borran en
      // cascada con su negocio o usuario.
      await tx.business.deleteMany();
      await tx.user.deleteMany();
      await tx.category.deleteMany();
      await tx.locality.deleteMany();

      const localityIds = new Map<LocalitySlug, string>();
      for (const locality of LOCALITIES) {
        // Una zona inválida rompe el estado y el horario de todos los negocios de la localidad (D-51).
        assertValidTimezone(locality.timezone);
        const created = await tx.locality.create({ data: locality });
        localityIds.set(locality.slug, created.id);
      }

      const categoryIds = new Map<string, string>();
      for (const category of CATEGORIES) {
        const created = await tx.category.create({ data: category });
        categoryIds.set(category.slug, created.id);
      }

      await tx.user.create({
        data: { email: 'admin@example.com', passwordHash, role: 'admin' },
      });

      const customerIds = new Map<CustomerEmail, string>();
      for (const customer of SEED_CUSTOMERS) {
        const created = await tx.user.create({
          data: {
            email: customer.email,
            name: customer.name,
            passwordHash,
            role: 'customer',
          },
        });
        customerIds.set(customer.email, created.id);
      }

      const businessIds = new Map<string, string>();
      // Un dueño por negocio: el MVP muestra un negocio por dueño (D-20).
      for (const [index, business] of BUSINESSES.entries()) {
        const [latitude, longitude] = business.coordinates ?? [null, null];

        const created = await tx.business.create({
          data: {
            name: business.name,
            slug: business.slug,
            description: business.description,
            latitude,
            longitude,
            photoKey: photoKeys.get(business.slug) ?? null,
            // Misma validación que va a usar la API antes de guardar (D-22).
            paymentMethods: paymentMethodsSchema.parse(business.paymentMethods),
            offersDelivery: business.offersDelivery ?? false,
            isPaused: business.isPaused ?? false,
            approvalStatus: 'approved',
            owner: {
              create: {
                email: `owner${index + 1}@example.com`,
                name: business.ownerName,
                passwordHash,
                role: 'owner',
              },
            },
            locality: { connect: { id: localityIds.get(business.locality) } },
            category: { connect: { id: categoryIds.get(business.category) } },
            openingHours: { create: business.openingHours },
            contactChannels: { create: business.contactChannels },
          },
        });
        businessIds.set(business.slug, created.id);
      }

      for (const review of REVIEWS) {
        const businessId = businessIds.get(review.businessSlug);
        const userId = customerIds.get(review.customerEmail);
        if (!businessId || !userId) continue;

        await tx.businessReview.create({
          data: {
            businessId,
            userId,
            rating: review.rating,
            comment: review.comment,
          },
        });
      }

      const customer1Id = customerIds.get('customer1@example.com');
      if (customer1Id) {
        for (const slug of CUSTOMER1_FAVORITES) {
          const businessId = businessIds.get(slug);
          if (!businessId) continue;
          await tx.favorite.create({
            data: { userId: customer1Id, businessId },
          });
        }
      }
    },
    { timeout: 30_000 },
  );

  const totalUsers = BUSINESSES.length + SEED_CUSTOMERS.length + 1;
  console.log(
    `Seed listo: ${LOCALITIES.length} localidades, ${CATEGORIES.length} rubros, ${BUSINESSES.length} negocios, ${totalUsers} usuarios, ${REVIEWS.length} reseñas y ${CUSTOMER1_FAVORITES.length} favoritos.`,
  );
  console.log(
    `Cuentas: admin@example.com, owner1..owner${BUSINESSES.length}@example.com y customer1..customer${SEED_CUSTOMERS.length}@example.com, contraseña "${SEED_PASSWORD}".`,
  );
}

void main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
