import { Injectable } from '@angular/core';
import { Dimension, DimensionRequest } from '@shared/models/banco.model';
import { PATHS } from '@shared/models/paths.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class DimensionService extends CrudService<Dimension, DimensionRequest> {
  protected readonly ruta = PATHS.DIMENSIONES;
}
