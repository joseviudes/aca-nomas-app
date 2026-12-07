import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../../shared/errors/http-errors.js';
import type { PaginationQuery } from '../../../shared/pagination/pagination.js';
import type { BusinessSlugParams } from '../../businesses/schemas/business.schema.js';
import type { UpsertReviewBody } from '../schemas/review.schema.js';
import type { ReviewService } from '../services/review.service.js';

function sessionUserId(req: Request): string {
  if (!req.user) throw new UnauthorizedError();
  return req.user.id;
}

export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    const query = req.query as unknown as PaginationQuery;
    res.json(await this.reviewService.listByBusinessSlug(slug, query));
  };

  getOwn = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    res.json(await this.reviewService.getOwn(slug, sessionUserId(req)));
  };

  upsert = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    const body = req.body as UpsertReviewBody;
    res.json(await this.reviewService.upsert(slug, sessionUserId(req), body));
  };

  removeOwn = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    await this.reviewService.removeOwn(slug, sessionUserId(req));
    res.status(204).end();
  };
}
