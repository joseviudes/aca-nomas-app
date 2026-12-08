import type { Request, Response } from 'express';
import type { BusinessSlugParams } from '../schemas/business.schema.js';
import type { UpdateOpeningHoursBody } from '../schemas/owner-hours.schema.js';
import type { OwnerHoursService } from '../services/owner-hours.service.js';

// Todas las rutas van detrás de requireAuth y requireBusinessOwner. validate ya reemplazó body y
// params por lo parseado; Express no conoce esos tipos, por eso las conversiones.
const slugOf = (req: Request): string => (req.params as BusinessSlugParams).slug;

export class OwnerHoursController {
  constructor(private readonly ownerHoursService: OwnerHoursService) {}

  getSchedule = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.ownerHoursService.getSchedule(slugOf(req)));
  };

  saveSchedule = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.ownerHoursService.saveSchedule(slugOf(req), req.body as UpdateOpeningHoursBody),
    );
  };

  getStatus = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.ownerHoursService.getStatus(slugOf(req)));
  };

  markClosedToday = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.ownerHoursService.markClosedToday(slugOf(req)));
  };

  clearClosedToday = async (req: Request, res: Response): Promise<void> => {
    await this.ownerHoursService.clearClosedToday(slugOf(req));
    res.status(204).end();
  };

  pause = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.ownerHoursService.pause(slugOf(req)));
  };

  resume = async (req: Request, res: Response): Promise<void> => {
    await this.ownerHoursService.resume(slugOf(req));
    res.status(204).end();
  };
}
