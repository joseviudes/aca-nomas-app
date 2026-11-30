import type { Prisma, PrismaClient } from '../../../generated/prisma/client.js';
import type { DayOfWeek, OpeningHours } from '../../opening-hours/domain/opening-hours.types.js';
import { toOffset } from '../../../shared/pagination/pagination.js';
import type {
  BusinessDetailEntry,
  BusinessListCriteria,
  BusinessListEntry,
  BusinessListFilters,
  BusinessListPage,
  BusinessRepository,
} from '../../../shared/ports/business.repository.js';

// PostgreSQL devuelve TIME y DATE como Date en UTC (1970-01-01T08:00:00Z, 2026-11-17T00:00:00Z).
// isOpenNow trabaja con las horas y la fecha locales tal como se guardaron, sin zona.
const toTime = (value: Date): string => value.toISOString().slice(11, 16);
const toDate = (value: Date): string => value.toISOString().slice(0, 10);

// Lo que hay que leer de la base para saber el estado y el horario de un negocio. Lo comparten el
// listado y la ficha: así los dos calculan el estado con los mismos datos.
const OPENING_HOURS_SELECT = {
  isPaused: true,
  closedTodayDate: true,
  locality: { select: { timezone: true } },
  openingHours: { select: { dayOfWeek: true, opensAt: true, closesAt: true } },
} as const;

interface OpeningHoursRow {
  isPaused: boolean;
  closedTodayDate: Date | null;
  openingHours: { dayOfWeek: number; opensAt: Date; closesAt: Date }[];
}

// Lo que lee el listado de cada negocio. Lo comparten findPage y findAll.
const LIST_SELECT = {
  slug: true,
  name: true,
  photoKey: true,
  category: { select: { slug: true, name: true } },
  ...OPENING_HOURS_SELECT,
} as const;

// RF-05: sin ubicación del visitante, el orden es por nombre. El slug es único y desempata dos
// negocios con el mismo nombre, así ninguno se repite ni se pierde entre páginas. "Abiertos
// primero" se suma con US-05.
const LIST_ORDER_BY = [
  { name: 'asc' },
  { slug: 'asc' },
] as const satisfies Prisma.BusinessOrderByWithRelationInput[];

function toOpeningHours(row: OpeningHoursRow): OpeningHours {
  return {
    isPaused: row.isPaused,
    closedTodayDate: row.closedTodayDate ? toDate(row.closedTodayDate) : null,
    shifts: row.openingHours.map((shift) => ({
      // La base solo acepta de 1 a 7 (opening_hours_day_of_week_check).
      dayOfWeek: shift.dayOfWeek as DayOfWeek,
      opensAt: toTime(shift.opensAt),
      closesAt: toTime(shift.closesAt),
    })),
  };
}

interface ListRow extends OpeningHoursRow {
  slug: string;
  name: string;
  photoKey: string | null;
  category: { slug: string; name: string };
  locality: { timezone: string };
}

function toListEntry(row: ListRow): BusinessListEntry {
  return {
    slug: row.slug,
    name: row.name,
    photoKey: row.photoKey,
    category: row.category,
    timezone: row.locality.timezone,
    openingHours: toOpeningHours(row),
  };
}

export class PrismaBusinessRepository implements BusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // US-02: ids de los negocios que tienen el texto en el nombre o en la descripción, sin importar
  // mayúsculas ni tildes (D-55). Prisma no tiene unaccent, por eso va en SQL. strpos busca el texto
  // tal cual: con ILIKE, un q con % o _ funcionaría como comodín. unaccent no es inmutable, así que
  // no usa índices: alcanza para los negocios de una localidad.
  private async findIdsMatching(text: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM businesses
      WHERE strpos(lower(unaccent(name)), lower(unaccent(${text}::text))) > 0
         OR strpos(lower(unaccent(coalesce(description, ''))), lower(unaccent(${text}::text))) > 0`;
    return rows.map((row) => row.id);
  }

  // Cada filtro suma una condición y el negocio tiene que cumplirlas todas. El mismo where sirve
  // para la página y para el total, así el total cuenta lo que se filtró.
  private async toWhere(filters: BusinessListFilters): Promise<Prisma.BusinessWhereInput> {
    const conditions: Prisma.BusinessWhereInput[] = [];
    if (filters.category) conditions.push({ category: { slug: filters.category } });
    if (filters.q !== undefined) {
      conditions.push({ id: { in: await this.findIdsMatching(filters.q) } });
    }
    return { AND: conditions };
  }

  async findPage(criteria: BusinessListCriteria): Promise<BusinessListPage> {
    const where = await this.toWhere(criteria);

    // En una transacción, para que el total y la página se lean de la misma foto de la base.
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.business.findMany({
        where,
        select: LIST_SELECT,
        orderBy: LIST_ORDER_BY,
        skip: toOffset(criteria),
        take: criteria.limit,
      }),
      this.prisma.business.count({ where }),
    ]);

    return { items: rows.map(toListEntry), total };
  }

  // US-04: sin paginar, porque el servicio tiene que calcular el estado de cada negocio antes de
  // elegir la página (D-59). Alcanza para los negocios de una localidad (D-22).
  async findAll(filters: BusinessListFilters): Promise<BusinessListEntry[]> {
    const rows = await this.prisma.business.findMany({
      where: await this.toWhere(filters),
      select: LIST_SELECT,
      orderBy: LIST_ORDER_BY,
    });
    return rows.map(toListEntry);
  }

  async findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    const row = await this.prisma.business.findUnique({
      where: { slug },
      select: {
        slug: true,
        name: true,
        description: true,
        photoKey: true,
        category: { select: { slug: true, name: true } },
        ...OPENING_HOURS_SELECT,
      },
    });
    if (!row) return null;

    return {
      slug: row.slug,
      name: row.name,
      description: row.description,
      photoKey: row.photoKey,
      category: row.category,
      timezone: row.locality.timezone,
      openingHours: toOpeningHours(row),
    };
  }
}
