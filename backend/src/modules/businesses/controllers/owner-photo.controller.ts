import type { Request, Response } from 'express';
import type { BusinessSlugParams } from '../schemas/business.schema.js';
import type { OwnerPhotoService } from '../services/owner-photo.service.js';

// Va detrás de requireAuth, requireBusinessOwner y la lectura del multipart (`req.file`). validate
// ya reemplazó params por lo parseado; Express no conoce ese tipo, por eso la conversión.
export class OwnerPhotoController {
  constructor(private readonly ownerPhotoService: OwnerPhotoService) {}

  upload = async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params as BusinessSlugParams;
    res.json(await this.ownerPhotoService.upload(slug, req.file?.buffer));
  };
}
