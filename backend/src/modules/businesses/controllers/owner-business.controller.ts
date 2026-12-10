import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../../shared/errors/http-errors.js';
import type { PaginationQuery } from '../../../shared/pagination/pagination.js';
import type { BusinessSlugParams } from '../schemas/business.schema.js';
import type { CreateBusinessBody, UpdateBusinessBody } from '../schemas/owner-business.schema.js';
import type { OwnerBusinessService } from '../services/owner-business.service.js';

// Todas las rutas van detrás de requireAuth, que deja la sesión en req.user. validate ya reemplazó
// body, params y query por lo parseado; Express no conoce esos tipos, por eso las conversiones.
function sessionUserId(req: Request): string {
  if (!req.user) throw new UnauthorizedError();
  return req.user.id;
}

export class OwnerBusinessController {
  constructor(private readonly ownerBusinessService: OwnerBusinessService) {}

  listOwn = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as PaginationQuery;
    res.json(await this.ownerBusinessService.listOwn(sessionUserId(req), query));
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const business = await this.ownerBusinessService.create(
      sessionUserId(req),
      req.body as CreateBusinessBody,
    );
    res.status(201).json(business);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    res.json(await this.ownerBusinessService.update(slug, req.body as UpdateBusinessBody));
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    await this.ownerBusinessService.delete(slug);
    res.status(204).end();
  };
}
