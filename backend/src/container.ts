import { prisma } from './infrastructure/database/prisma.js';
import { AuthController } from './modules/auth/controllers/auth.controller.js';
import { PrismaUserRepository } from './modules/auth/repositories/prisma-user.repository.js';
import { AuthService } from './modules/auth/services/auth.service.js';
import { BusinessController } from './modules/businesses/controllers/business.controller.js';
import { PrismaBusinessRepository } from './modules/businesses/repositories/prisma-business.repository.js';
import { BusinessService } from './modules/businesses/services/business.service.js';
import { OpeningHoursService } from './modules/opening-hours/services/opening-hours.service.js';

// Raíz de composición (D-06): el único lugar que conoce las implementaciones concretas.
// Cada módulo se conecta acá por constructor, de abajo hacia arriba.
const userRepository = new PrismaUserRepository(prisma);
const authService = new AuthService(userRepository);

const openingHoursService = new OpeningHoursService();
const businessRepository = new PrismaBusinessRepository(prisma);
const businessService = new BusinessService(businessRepository, openingHoursService);

export const container = {
  authController: new AuthController(authService),
  businessController: new BusinessController(businessService),
};

export async function closeContainer(): Promise<void> {
  await prisma.$disconnect();
}
