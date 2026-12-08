import { Injectable, inject } from '@angular/core';
import { Dashboard, RangoRiesgo } from '@shared/models/evaluacion.model';
import { PATHS } from '@shared/models/paths.model';
import { Observable, shareReplay } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class EvaluacionService {
  private readonly api = inject(ApiService);
  private readonly rangos$ = this.api.get<RangoRiesgo[]>(PATHS.RANGOS_RIESGO).pipe(shareReplay(1));

  rangos(): Observable<RangoRiesgo[]> {
    return this.rangos$;
  }

  dashboard(): Observable<Dashboard> {
    return this.api.get<Dashboard>(PATHS.DASHBOARD);
  }
}
