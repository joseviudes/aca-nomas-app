import { Router } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import type { LocalityController } from '../controllers/locality.controller.js';
import { localityListQuerySchema } from '../schemas/locality.schema.js';

// Se monta en /localities desde src/routes.ts (D-23). Documentado en localities.openapi.ts (D-34).
export function createLocalitiesRouter(controller: LocalityController): Router {
  const router = Router();

  // Público, sin sesión.
  router.get('/', validate({ query: localityListQuerySchema }), controller.list);

  return router;
}
