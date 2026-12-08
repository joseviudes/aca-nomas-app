// Reglas y valores compartidos entre el backend, la web y el panel (D-57).
// El script `npm run contract:export` exporta estas constantes a `web/` y `panel/`.

export const DEFAULT_PAGE_SIZE = 20;
// Tope para que nadie pida la base entera en una sola request. A confirmar en el diseño de la API (D-20).
export const MAX_PAGE_SIZE = 100;

// Tope del texto de búsqueda, para que no llegue a la base una consulta enorme. Con 100 caracteres
// sobra para un nombre de negocio (la descripción admite 80).
export const MAX_SEARCH_LENGTH = 100;

// Tope de la descripción de un negocio (RF-16).
export const MAX_DESCRIPTION_LENGTH = 80;

// Tope del nombre de un negocio (US-15). Igual que el texto de búsqueda, así un nombre entero
// entra en el buscador.
export const MAX_NAME_LENGTH = 100;

// Límites de contraseña para registro y login (US-12). bcrypt ignora lo que pase de 72 bytes.
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;

// Tope del nombre visible de una cuenta de usuario.
export const MAX_USER_NAME_LENGTH = 80;

// Roles de usuario en la plataforma. `admin` nunca se puede elegir desde el registro público.
export const USER_ROLES = ['owner', 'admin', 'customer'] as const;
export type UserRole = (typeof USER_ROLES)[number];
export const REGISTERABLE_ROLES = ['owner', 'customer'] as const;
export type RegisterableRole = (typeof REGISTERABLE_ROLES)[number];

// Calificaciones y reseñas de negocios.
export const MIN_REVIEW_RATING = 1;
export const MAX_REVIEW_RATING = 5;
export const MAX_REVIEW_COMMENT_LENGTH = 500;

// Estado actual del negocio (RN-01). Lo calcula isOpenNow (HT-01) y no se guarda en la base (D-22).
export const BUSINESS_STATES = ['open', 'closed', 'closed_today', 'paused'] as const;

// Estado de moderación del negocio. Solo los aprobados son visibles al público.
export const BUSINESS_APPROVAL_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type BusinessApprovalStatus = (typeof BUSINESS_APPROVAL_STATUSES)[number];
export const MAX_REJECTION_REASON_LENGTH = 200;

// Turnos por día en el horario semanal (RF-22).
export const MAX_SHIFTS_PER_DAY = 2;

// Motivo del estado que ve el dueño en su panel (US-25, D-66). Dice por qué el negocio figura así,
// no solo cómo: dentro del horario, fuera del horario, sin horario cargado, "hoy no abro" o pausa.
export const STATUS_REASONS = [
  'within_hours',
  'outside_hours',
  'no_hours',
  'closed_today',
  'paused',
] as const;
export type StatusReason = (typeof STATUS_REASONS)[number];

// Foto del negocio (US-19, D-14, D-68): formatos y tamaño que acepta la subida. El servidor mira
// el contenido real del archivo y no solo lo que declara el cliente.
export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type PhotoMimeType = (typeof PHOTO_MIME_TYPES)[number];
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;

// Medios de pago permitidos (RF-18). La base guarda la lista en JSONB y no valida los valores (D-22).
export const PAYMENT_METHODS = ['cash', 'transfer', 'card', 'mercado_pago'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

// Canales de contacto de la ficha (US-16). Son los valores del enum channel_type de la base (D-22).
export const CHANNEL_TYPES = ['whatsapp', 'instagram'] as const;
export type ChannelType = (typeof CHANNEL_TYPES)[number];

// WhatsApp en formato internacional (E.164): + y de 8 a 15 dígitos, sin espacios ni guiones (D-65).
export const WHATSAPP_PATTERN_SOURCE = '^\\+[1-9]\\d{7,14}$';

// Usuario de Instagram sin @: letras, números, punto y guion bajo, hasta 30 caracteres (D-65).
export const INSTAGRAM_PATTERN_SOURCE = '^[A-Za-z0-9._]{1,30}$';

// Mismo formato que los slugs del seed: minúsculas, números y guiones (panaderia, mercado-central).
export const SLUG_PATTERN_SOURCE = '^[a-z0-9]+(?:-[a-z0-9]+)*$';

// Hora local de la localidad en `HH:mm` (D-11).
export const LOCAL_TIME_PATTERN_SOURCE = '^([01]\\d|2[0-3]):[0-5]\\d$';

// Caracteres de control ASCII (0x00–0x1F y 0x7F). PostgreSQL rechaza \0 en texto UTF-8 y
// ninguno tiene sentido en parámetros o textos de entrada de la API.
export const CONTROL_CHARACTERS_PATTERN = '[\\u0000-\\u001f\\u007f]';
export const CONTROL_CHARACTERS = new RegExp(CONTROL_CHARACTERS_PATTERN);
