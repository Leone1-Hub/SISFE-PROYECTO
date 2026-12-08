import { inject } from '@angular/core';
import { Parametros } from '@shared/models/api.model';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export abstract class CrudService<T, R> {
  protected readonly api = inject(ApiService);
  protected abstract readonly ruta: string;

  listar(parametros?: Parametros): Observable<T[]> {
    return this.api.get<T[]>(this.ruta, parametros);
  }

  obtener(id: number): Observable<T> {
    return this.api.get<T>(`${this.ruta}/${id}`);
  }

  crear(datos: R): Observable<T> {
    return this.api.post<T>(this.ruta, datos);
  }

  actualizar(id: number, datos: R): Observable<T> {
    return this.api.put<T>(`${this.ruta}/${id}`, datos);
  }

  guardar(id: number | null, datos: R): Observable<T> {
    return id ? this.actualizar(id, datos) : this.crear(datos);
  }

  eliminar(id: number): Observable<void> {
    return this.api.delete(`${this.ruta}/${id}`);
  }
}
