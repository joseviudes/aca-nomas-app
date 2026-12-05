import type { Request, Response } from 'express';
import type { LocalityListQuery } from '../schemas/locality.schema.js';
import type { LocalityService } from '../services/locality.service.js';

export class LocalityController {
  constructor(private readonly localityService: LocalityService) {}

  // Función flecha: el router la recibe suelta y tiene que conservar el this.
  list = async (req: Request, res: Response) => {
    // validate ya reemplazó req.query por la consulta parseada (page y limit como números).
    const query = req.query as unknown as LocalityListQuery;
    res.json(await this.localityService.list(query));
  };
}
