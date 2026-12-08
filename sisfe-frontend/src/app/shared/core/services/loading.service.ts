import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pendientes = signal(0);
  readonly cargando = computed(() => this.pendientes() > 0);

  iniciar(): void {
    this.pendientes.update((total) => total + 1);
  }

  terminar(): void {
    this.pendientes.update((total) => Math.max(0, total - 1));
  }
}
