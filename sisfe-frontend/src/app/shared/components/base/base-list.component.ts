import { Directive, OnInit, computed, inject, signal } from '@angular/core';
import { DialogService } from '@shared/core/services/dialog.service';
import { ToastService } from '@shared/core/services/toast.service';
import { extraerApiError } from '@shared/utils/http.utils';
import { filtrarPorTexto } from '@shared/utils/texto.utils';
import { Observable, finalize } from 'rxjs';

@Directive()
export abstract class BaseListComponent<T> implements OnInit {
  protected readonly dialog = inject(DialogService);
  protected readonly toast = inject(ToastService);

  readonly items = signal<T[]>([]);
  readonly cargando = signal(true);
  readonly texto = signal('');
  readonly filtrados = computed(() =>
    filtrarPorTexto(this.items().filter((item) => this.filtroAdicional(item)), this.texto(), (item) => this.camposBusqueda(item)),
  );

  protected abstract consultar(): Observable<T[]>;

  protected abstract camposBusqueda(item: T): (string | null | undefined)[];

  protected filtroAdicional(_item: T): boolean {
    return true;
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.consultar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (items) => this.items.set(items),
        error: (error) => this.toast.error(extraerApiError(error).mensaje),
      });
  }

  protected async eliminarConConfirmacion(opciones: {
    titulo: string;
    mensaje: string;
    detalle?: string;
    exito: string;
    peticion: () => Observable<unknown>;
  }): Promise<void> {
    const confirmado = await this.dialog.confirmarEliminacion(opciones.titulo, opciones.mensaje, opciones.detalle);
    if (!confirmado) {
      return;
    }
    opciones.peticion().subscribe({
      next: () => {
        this.toast.exito(opciones.exito);
        this.cargar();
      },
      error: (error) => this.dialog.error('No se pudo eliminar', extraerApiError(error).mensaje, 'Entendido'),
    });
  }
}
