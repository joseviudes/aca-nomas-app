import { env } from './config/env.js';
import { JwtTokenService } from './infrastructure/auth/jwt-token.service.js';
import { prisma } from './infrastructure/database/prisma.js';
import { ConsoleEmailService } from './infrastructure/email/console-email.service.js';
import { ResendEmailService } from './infrastructure/email/resend-email.service.js';
import { LocalStorageService } from './infrastructure/storage/local-storage.service.js';
import { SupabaseStorageService } from './infrastructure/storage/supabase-storage.service.js';
import { AuthController } from './modules/auth/controllers/auth.controller.js';
import { SESSION_TTL_SECONDS } from './modules/auth/domain/session.js';
import { PrismaUserRepository } from './modules/auth/repositories/prisma-user.repository.js';
import { AuthService } from './modules/auth/services/auth.service.js';
import { AdminBusinessController } from './modules/businesses/controllers/admin-business.controller.js';
import { BusinessController } from './modules/businesses/controllers/business.controller.js';
import { CategoryController } from './modules/businesses/controllers/category.controller.js';
import { OwnerBusinessController } from './modules/businesses/controllers/owner-business.controller.js';
import { OwnerHoursController } from './modules/businesses/controllers/owner-hours.controller.js';
import { OwnerPhotoController } from './modules/businesses/controllers/owner-photo.controller.js';
import { PrismaAdminBusinessRepository } from './modules/businesses/repositories/prisma-admin-business.repository.js';
import { PrismaBusinessRepository } from './modules/businesses/repositories/prisma-business.repository.js';
import { PrismaCategoryRepository } from './modules/businesses/repositories/prisma-category.repository.js';
import { PrismaOwnerBusinessRepository } from './modules/businesses/repositories/prisma-owner-business.repository.js';
import { PrismaOwnerHoursRepository } from './modules/businesses/repositories/prisma-owner-hours.repository.js';
import { PrismaOwnerPhotoRepository } from './modules/businesses/repositories/prisma-owner-photo.repository.js';
import { AdminBusinessService } from './modules/businesses/services/admin-business.service.js';
import { BusinessService } from './modules/businesses/services/business.service.js';
import { CategoryService } from './modules/businesses/services/category.service.js';
import { OwnerBusinessService } from './modules/businesses/services/owner-business.service.js';
import { OwnerHoursService } from './modules/businesses/services/owner-hours.service.js';
import { OwnerPhotoService } from './modules/businesses/services/owner-photo.service.js';
import { FavoriteController } from './modules/favorites/controllers/favorite.controller.js';
import { PrismaFavoriteRepository } from './modules/favorites/repositories/prisma-favorite.repository.js';
import { FavoriteService } from './modules/favorites/services/favorite.service.js';
import { LocalityController } from './modules/localities/controllers/locality.controller.js';
import { PrismaLocalityRepository } from './modules/localities/repositories/prisma-locality.repository.js';
import { LocalityService } from './modules/localities/services/locality.service.js';
import { OpeningHoursService } from './modules/opening-hours/services/opening-hours.service.js';
import { ReviewController } from './modules/reviews/controllers/review.controller.js';
import { PrismaReviewRepository } from './modules/reviews/repositories/prisma-review.repository.js';
import { ReviewService } from './modules/reviews/services/review.service.js';
import { SessionCookie } from './shared/http/session-cookie.js';
import { createLoginRateLimit } from './shared/middlewares/login-rate-limit.js';
import { createRegisterRateLimit } from './shared/middlewares/register-rate-limit.js';
import { createRequireAuth } from './shared/middlewares/require-auth.js';
import { createRequireBusinessOwner } from './shared/middlewares/require-business-owner.js';
import { createRequireRole } from './shared/middlewares/require-role.js';

// Login: 10 intentos fallidos por IP cada 15 minutos (D-10).
const LOGIN_RATE_LIMIT = { windowMs: 15 * 60 * 1000, maxFailedAttempts: 10 };
// Registro: 10 solicitudes por IP cada 15 minutos para frenar creación masiva de cuentas.
const REGISTER_RATE_LIMIT = { windowMs: 15 * 60 * 1000, maxRequests: 10 };

// Raíz de composición (D-06): el único lugar que conoce las implementaciones concretas.
// Cada módulo se conecta acá por constructor, de abajo hacia arriba.
const userRepository = new PrismaUserRepository(prisma);
const tokenService = new JwtTokenService(env.JWT_SECRET, SESSION_TTL_SECONDS);
const sessionCookie = new SessionCookie({
  secure: env.NODE_ENV === 'production',
  sameSite: env.COOKIE_SAME_SITE,
  maxAgeMs: SESSION_TTL_SECONDS * 1000,
});
const authService = new AuthService(userRepository, tokenService);

// Las fotos van al disco en desarrollo y a Supabase Storage en staging y producción (D-14).
const storageService =
  env.STORAGE.driver === 'supabase'
    ? new SupabaseStorageService({
        url: env.STORAGE.url,
        serviceRoleKey: env.STORAGE.serviceRoleKey,
        bucket: env.STORAGE.bucket,
      })
    : new LocalStorageService(env.STORAGE);

// Los correos salen por consola en desarrollo y por Resend en producción.
const emailService =
  env.EMAIL.driver === 'resend'
    ? new ResendEmailService({ apiKey: env.EMAIL.apiKey, from: env.EMAIL.from })
    : new ConsoleEmailService();

const openingHoursService = new OpeningHoursService();
const businessRepository = new PrismaBusinessRepository(prisma);
const businessService = new BusinessService(
  businessRepository,
  openingHoursService,
  storageService,
);
const ownerBusinessService = new OwnerBusinessService(
  new PrismaOwnerBusinessRepository(prisma),
  storageService,
  {
    emailService,
    adminNotificationEmail: env.ADMIN_NOTIFICATION_EMAIL,
    panelUrl: env.PANEL_URL,
  },
);
const adminBusinessService = new AdminBusinessService(
  new PrismaAdminBusinessRepository(prisma),
  storageService,
  emailService,
  { panelUrl: env.PANEL_URL },
);
const ownerPhotoService = new OwnerPhotoService(
  new PrismaOwnerPhotoRepository(prisma),
  storageService,
);
const ownerHoursService = new OwnerHoursService(
  new PrismaOwnerHoursRepository(prisma),
  openingHoursService,
);
const categoryRepository = new PrismaCategoryRepository(prisma);
const categoryService = new CategoryService(categoryRepository);
const localityRepository = new PrismaLocalityRepository(prisma);
const localityService = new LocalityService(localityRepository);
const favoriteRepository = new PrismaFavoriteRepository(prisma);
const favoriteService = new FavoriteService(
  favoriteRepository,
  openingHoursService,
  storageService,
);
const reviewRepository = new PrismaReviewRepository(prisma);
const reviewService = new ReviewService(reviewRepository);

export const container = {
  authController: new AuthController(authService, sessionCookie),
  // Para las rutas del panel (US-14): requireAuth primero, requireOwnerRole después y, si el
  // negocio va en la ruta, requireBusinessOwner al final.
  requireAuth: createRequireAuth(sessionCookie, tokenService),
  requireOwnerRole: createRequireRole('owner', 'admin'),
  requireAdminRole: createRequireRole('admin'),
  requireBusinessOwner: createRequireBusinessOwner(businessService),
  loginRateLimit: createLoginRateLimit(LOGIN_RATE_LIMIT),
  registerRateLimit: createRegisterRateLimit(REGISTER_RATE_LIMIT),
  adminBusinessController: new AdminBusinessController(adminBusinessService),
  businessController: new BusinessController(businessService),
  ownerBusinessController: new OwnerBusinessController(ownerBusinessService),
  ownerHoursController: new OwnerHoursController(ownerHoursService),
  ownerPhotoController: new OwnerPhotoController(ownerPhotoService),
  categoryController: new CategoryController(categoryService),
  localityController: new LocalityController(localityService),
  favoriteController: new FavoriteController(favoriteService),
  reviewController: new ReviewController(reviewService),
};

// Con el driver local, la API sirve la carpeta de fotos (app.ts); con Supabase no hay nada que servir.
export const localUploads =
  env.STORAGE.driver === 'local' ? { directory: env.STORAGE.directory } : undefined;

export async function closeContainer(): Promise<void> {
  await prisma.$disconnect();
}
