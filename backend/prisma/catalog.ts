// Catálogo base de localidades y rubros de AcáNomás.
// Lo comparten el bootstrap de producción (idempotente) y el seed de desarrollo.

export const LOCALITIES = [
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

export type LocalitySlug = (typeof LOCALITIES)[number]['slug'];

export const CATEGORIES = [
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
  { name: 'Comidas', slug: 'comidas' },
  { name: 'Heladería', slug: 'heladeria' },
  { name: 'Supermercado', slug: 'supermercado' },
  { name: 'Carnicería', slug: 'carniceria' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
