import { Injectable } from '@angular/core';
import { Institucion, InstitucionRequest } from '@shared/models/institucion.model';
import { PATHS } from '@shared/models/paths.model';
import { Observable, map } from 'rxjs';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class InstitucionService extends CrudService<Institucion, InstitucionRequest> {
  protected readonly ruta = PATHS.INSTITUCIONES;

  existeCodigo(codigo: string, excluirId: number | null): Observable<boolean> {
    return this.api
      .get<{ existe: boolean }>(PATHS.INSTITUCIONES_EXISTE, { codigo, excluirId })
      .pipe(map((respuesta) => respuesta.existe));
  }
}
