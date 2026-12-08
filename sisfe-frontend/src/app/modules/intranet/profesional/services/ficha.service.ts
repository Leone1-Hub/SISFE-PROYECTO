import { HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Evaluacion, FichaResumen } from '@shared/models/evaluacion.model';
import { PATHS } from '@shared/models/paths.model';
import { ApiService } from '@shared/services/api.service';
import { Observable } from 'rxjs';
import { FichaDetalle, FichaRequest, MapaRespuestas } from '../models/ficha.model';

export interface FiltroFichas {
  filtro?: string;
  texto?: string;
}

@Injectable({ providedIn: 'root' })
export class FichaService {
  private readonly api = inject(ApiService);

  listar(filtros: FiltroFichas = {}): Observable<FichaResumen[]> {
    return this.api.get<FichaResumen[]>(PATHS.FICHAS, { ...filtros });
  }

  obtener(id: number): Observable<FichaDetalle> {
    return this.api.get<FichaDetalle>(`${PATHS.FICHAS}/${id}`);
  }

  guardar(id: number | null, datos: FichaRequest): Observable<FichaDetalle> {
    return id ? this.api.put<FichaDetalle>(`${PATHS.FICHAS}/${id}`, datos) : this.api.post<FichaDetalle>(PATHS.FICHAS, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.api.delete(`${PATHS.FICHAS}/${id}`);
  }

  calcular(respuestas: MapaRespuestas): Observable<Evaluacion> {
    return this.api.post<Evaluacion>(PATHS.FICHAS_CALCULAR, { respuestas });
  }

  exportar(filtros: FiltroFichas = {}): Observable<HttpResponse<Blob>> {
    return this.api.descargar(PATHS.FICHAS_EXPORTAR, { ...filtros });
  }
}
