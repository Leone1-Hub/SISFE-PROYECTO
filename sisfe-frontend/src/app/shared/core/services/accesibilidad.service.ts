import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { STORAGE_KEYS } from '@shared/models/constants.model';

const CLASE_DALTONISMO = 'modo-daltonismo';

@Injectable({ providedIn: 'root' })
export class AccesibilidadService {
  private readonly documento = inject(DOCUMENT);

  readonly daltonismo = signal(this.leer());

  constructor() {
    effect(() => {
      const activo = this.daltonismo();
      this.documento.documentElement.classList.toggle(CLASE_DALTONISMO, activo);
      try {
        localStorage.setItem(STORAGE_KEYS.DALTONISMO, activo ? '1' : '0');
      } catch {
        // Sin almacenamiento disponible: el modo solo dura la sesión actual
      }
    });
  }

  alternarDaltonismo(): void {
    this.daltonismo.update((activo) => !activo);
  }

  private leer(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEYS.DALTONISMO) === '1';
    } catch {
      return false;
    }
  }
}
