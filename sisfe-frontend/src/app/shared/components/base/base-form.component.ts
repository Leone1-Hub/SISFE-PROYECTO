import { Directive, OnInit, inject, input, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogService } from '@shared/core/services/dialog.service';
import { aplicarErroresServidor, enfocarPrimerError } from '@shared/utils/form.utils';
import { extraerApiError } from '@shared/utils/http.utils';
import { Observable, finalize } from 'rxjs';

@Directive()
export abstract class BaseFormComponent<T> implements OnInit {
  protected readonly dialog = inject(DialogService);
  protected readonly router = inject(Router);

  readonly id = input<string>();
  readonly guardando = signal(false);
  readonly cargando = signal(false);

  abstract readonly form: FormGroup;
  protected abstract readonly rutaListado: string;

  get esEdicion(): boolean {
    return !!this.idNumerico;
  }

  get idNumerico(): number | null {
    const valor = Number(this.id());
    return Number.isFinite(valor) && valor > 0 ? valor : null;
  }

  ngOnInit(): void {
    const id = this.idNumerico;
    if (id) {
      this.cargando.set(true);
      this.consultar(id)
        .pipe(finalize(() => this.cargando.set(false)))
        .subscribe({
          next: (registro) => this.alCargar(registro),
          error: (error) => this.manejarError(error, 'No se pudo cargar el registro').then(() => this.volver()),
        });
    }
  }

  volver(): void {
    this.router.navigateByUrl(this.rutaListado);
  }

  protected consultar(_id: number): Observable<T> {
    throw new Error('Consulta no implementada');
  }

  protected alCargar(_registro: T): void {}

  protected formularioValido(): boolean {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      enfocarPrimerError();
      return false;
    }
    return true;
  }

  protected enviar<R>(peticion: Observable<R>, alExito: (respuesta: R) => void): void {
    this.guardando.set(true);
    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: alExito,
      error: (error) => this.manejarError(error),
    });
  }

  protected manejarError(error: unknown, titulo = 'No se pudo guardar'): Promise<string> {
    const api = extraerApiError(error);
    aplicarErroresServidor(this.form, api);
    if (Object.keys(api.errores).length) {
      enfocarPrimerError();
    }
    return this.dialog.error(titulo, api.mensaje);
  }

  protected async confirmarRegistro(mensaje: string, permitirOtro = !this.esEdicion): Promise<void> {
    const botones = permitirOtro
      ? [
          { texto: 'Registrar otro', valor: 'otro' },
          { texto: 'Volver al listado', valor: 'listado', estilo: 'primario' as const },
        ]
      : [{ texto: 'Volver al listado', valor: 'listado', estilo: 'primario' as const }];
    const titulo = this.esEdicion ? 'Cambios guardados' : 'Registro exitoso';
    const valor = await this.dialog.exito(titulo, mensaje, botones);
    if (valor === 'otro') {
      this.reiniciar();
    } else {
      this.volver();
    }
  }

  protected reiniciar(): void {
    this.form.reset();
  }
}
