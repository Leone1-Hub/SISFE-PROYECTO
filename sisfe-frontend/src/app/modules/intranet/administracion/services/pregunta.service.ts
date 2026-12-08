import { Injectable } from '@angular/core';
import { Pregunta, PreguntaRequest } from '@shared/models/banco.model';
import { PATHS } from '@shared/models/paths.model';
import { CrudService } from '@shared/services/crud.service';

@Injectable({ providedIn: 'root' })
export class PreguntaService extends CrudService<Pregunta, PreguntaRequest> {
  protected readonly ruta = PATHS.PREGUNTAS;
}
