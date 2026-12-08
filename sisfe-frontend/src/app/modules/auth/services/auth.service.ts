import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from '@shared/services/api.service';
import { RUTA_INICIO, STORAGE_KEYS } from '@shared/models/constants.model';
import { PATHS } from '@shared/models/paths.model';
import { Observable, tap } from 'rxjs';
import { LoginRequest, Sesion, SesionGuardada } from '../models/sesion.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly estado = signal<SesionGuardada | null>(this.leer());

  readonly sesion = computed(() => this.estado()?.usuario ?? null);
  readonly token = computed(() => this.estado()?.token ?? null);
  readonly nombreCompleto = computed(() => {
    const usuario = this.sesion();
    return usuario ? `${usuario.nombres} ${usuario.apellidos}` : '';
  });

  iniciarSesion(credenciales: LoginRequest): Observable<Sesion> {
    return this.api.post<Sesion>(PATHS.AUTH.LOGIN, credenciales).pipe(tap((sesion) => this.guardar(sesion)));
  }

  cerrarSesion(): void {
    this.almacenamiento()?.removeItem(STORAGE_KEYS.SESION);
    this.estado.set(null);
  }

  rutaInicio(): string {
    const usuario = this.sesion();
    return usuario ? RUTA_INICIO[usuario.rol] : '/auth/login';
  }

  private guardar(sesion: Sesion): void {
    const guardada: SesionGuardada = { ...sesion, expiraEl: Date.now() + sesion.expiraEn };
    this.almacenamiento()?.setItem(STORAGE_KEYS.SESION, JSON.stringify(guardada));
    this.estado.set(guardada);
  }

  private leer(): SesionGuardada | null {
    try {
      const crudo = this.almacenamiento()?.getItem(STORAGE_KEYS.SESION);
      const sesion = crudo ? (JSON.parse(crudo) as SesionGuardada) : null;
      return sesion && sesion.expiraEl > Date.now() ? sesion : null;
    } catch {
      return null;
    }
  }

  private almacenamiento(): Storage | null {
    try {
      return sessionStorage;
    } catch {
      return null;
    }
  }
}
