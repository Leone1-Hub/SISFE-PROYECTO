import { Injectable } from '@angular/core';
import { PATHS } from '@shared/models/paths.model';
import { CrudService } from '@shared/services/crud.service';
import { Observable } from 'rxjs';
import { Usuario, UsuarioRequest } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService extends CrudService<Usuario, UsuarioRequest> {
  protected readonly ruta = PATHS.USUARIOS;

  cambiarEstado(id: number, activo: boolean): Observable<Usuario> {
    return this.api.patch<Usuario>(`${this.ruta}/${id}/estado`, { activo });
  }
}
