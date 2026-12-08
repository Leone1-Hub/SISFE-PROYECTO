import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '@env/environment';
import { Parametros } from '@shared/models/api.model';
import { construirParametros } from '@shared/utils/http.utils';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  get<T>(ruta: string, parametros?: Parametros): Observable<T> {
    return this.http.get<T>(this.url(ruta), { params: construirParametros(parametros) });
  }

  post<T>(ruta: string, cuerpo: unknown): Observable<T> {
    return this.http.post<T>(this.url(ruta), cuerpo);
  }

  put<T>(ruta: string, cuerpo: unknown): Observable<T> {
    return this.http.put<T>(this.url(ruta), cuerpo);
  }

  patch<T>(ruta: string, cuerpo: unknown): Observable<T> {
    return this.http.patch<T>(this.url(ruta), cuerpo);
  }

  delete<T = void>(ruta: string): Observable<T> {
    return this.http.delete<T>(this.url(ruta));
  }

  descargar(ruta: string, parametros?: Parametros): Observable<HttpResponse<Blob>> {
    return this.http.get(this.url(ruta), {
      params: construirParametros(parametros),
      observe: 'response',
      responseType: 'blob',
    });
  }

  private url(ruta: string): string {
    return `${this.base}/${ruta}`;
  }
}
