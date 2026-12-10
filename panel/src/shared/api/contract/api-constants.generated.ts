// Archivo generado por backend (npm run contract:export). No editar a mano.

export const DEFAULT_PAGE_SIZE = 20 as const;
export const MAX_PAGE_SIZE = 100 as const;
export const MAX_SEARCH_LENGTH = 100 as const;
export const MAX_DESCRIPTION_LENGTH = 80 as const;
export const MAX_NAME_LENGTH = 100 as const;
export const MIN_PASSWORD_LENGTH = 8 as const;
export const MAX_PASSWORD_LENGTH = 72 as const;
export const MAX_USER_NAME_LENGTH = 80 as const;
export const USER_ROLES = ["owner","admin","customer"] as const;
export const REGISTERABLE_ROLES = ["owner","customer"] as const;
export const MIN_REVIEW_RATING = 1 as const;
export const MAX_REVIEW_RATING = 5 as const;
export const MAX_REVIEW_COMMENT_LENGTH = 500 as const;
export const MAX_PHOTO_SIZE_BYTES = 5242880 as const;
export const PHOTO_MIME_TYPES = ["image/jpeg","image/png","image/webp"] as const;
export const MAX_SHIFTS_PER_DAY = 2 as const;
export const BUSINESS_STATES = ["open","closed","closed_today","paused"] as const;
export const STATUS_REASONS = ["within_hours","outside_hours","no_hours","closed_today","paused"] as const;
export const PAYMENT_METHODS = ["cash","transfer","card","mercado_pago"] as const;
export const CHANNEL_TYPES = ["whatsapp","instagram"] as const;
export const WHATSAPP_PATTERN_SOURCE = "^\\+[1-9]\\d{7,14}$" as const;
export const INSTAGRAM_PATTERN_SOURCE = "^[A-Za-z0-9._]{1,30}$" as const;
export const SLUG_PATTERN_SOURCE ="^[a-z0-9]+(?:-[a-z0-9]+)*$" as const;
export const LOCAL_TIME_PATTERN_SOURCE = "^([01]\\d|2[0-3]):[0-5]\\d$" as const;
export const CONTROL_CHARACTERS_PATTERN = "[\\u0000-\\u001f\\u007f]" as const;
