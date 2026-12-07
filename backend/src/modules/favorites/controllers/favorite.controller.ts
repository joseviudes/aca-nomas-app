import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../../shared/errors/http-errors.js';
import type { PaginationQuery } from '../../../shared/pagination/pagination.js';
import type { BusinessSlugParams } from '../../businesses/schemas/business.schema.js';
import type { AddFavoriteBody } from '../schemas/favorite.schema.js';
import type { FavoriteService } from '../services/favorite.service.js';

function sessionUserId(req: Request): string {
  if (!req.user) throw new UnauthorizedError();
  return req.user.id;
}

export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as PaginationQuery;
    res.json(await this.favoriteService.list(sessionUserId(req), query));
  };

  add = async (req: Request, res: Response): Promise<void> => {
    const { businessSlug } = req.body as AddFavoriteBody;
    const created = await this.favoriteService.add(sessionUserId(req), businessSlug);
    res.status(201).json(created);
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    await this.favoriteService.remove(sessionUserId(req), slug);
    res.status(204).end();
  };
}
