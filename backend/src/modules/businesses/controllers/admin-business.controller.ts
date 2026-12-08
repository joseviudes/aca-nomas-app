import type { Request, Response } from 'express';
import type { BusinessSlugParams } from '../schemas/business.schema.js';
import type {
  AdminBusinessListQuery,
  RejectBusinessBody,
} from '../schemas/admin-business.schema.js';
import type { AdminBusinessService } from '../services/admin-business.service.js';

export class AdminBusinessController {
  constructor(private readonly adminBusinessService: AdminBusinessService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { status } = req.query as unknown as AdminBusinessListQuery;
    res.json(await this.adminBusinessService.list(status));
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    res.json(await this.adminBusinessService.approve(slug));
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    const { reason } = req.body as RejectBusinessBody;
    res.json(await this.adminBusinessService.reject(slug, reason));
  };
}
