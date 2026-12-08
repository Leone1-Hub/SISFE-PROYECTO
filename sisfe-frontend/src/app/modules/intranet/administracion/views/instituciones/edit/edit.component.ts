import { Component, inject } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BaseFormComponent } from '@shared/components/base/base-form.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SoloNumerosDirective } from '@shared/core/directives/solo-numeros.directive';
import { Institucion, InstitucionRequest } from '@shared/models/institucion.model';
import { InstitucionService } from '@shared/services/institucion.service';
import { Validadores, limpiarTexto } from '@shared/utils/form.utils';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { Observable, catchError, filter, map, of, switchMap, take, timer } from 'rxjs';

@Component({
  selector: 'app-institucion-edit',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FormFieldComponent, IconComponent, SoloNumerosDirective],
  templateUrl: './edit.component.html',
})
export class InstitucionEditComponent extends BaseFormComponent<Institucion> {
  private readonly institucionService = inject(InstitucionService);

  protected readonly rutaListado = '/admin/instituciones';

  readonly form = inject(FormBuilder).nonNullable.group({
    codigoModular: ['', { validators: Validadores.texto(20), asyncValidators: this.codigoDisponible(), updateOn: 'blur' }],
    nombre: ['', Validadores.texto(150)],
    direccion: ['', Validadores.texto(200)],
    telefono: ['', [Validators.required, Validadores.telefono]],
    contacto: ['', Validadores.texto(120)],
    correo: ['', [Validators.required, Validadores.correo, Validators.maxLength(120)]],
  });

  readonly mensajes = {
    codigoModular: { required: 'Ingrese el código modular', duplicado: 'Este código ya está en uso' },
    telefono: { required: 'El teléfono debe tener 9 dígitos', pattern: 'El teléfono debe tener 9 dígitos' },
    correo: { required: 'Ingrese el correo', pattern: 'El correo no es válido' },
  };

  protected override consultar(id: number): Observable<Institucion> {
    return this.institucionService.obtener(id);
  }

  protected override alCargar(institucion: Institucion): void {
    this.form.patchValue(institucion);
  }

  guardar(): void {
    if (this.form.pending) {
      this.form.statusChanges.pipe(filter((estado) => estado !== 'PENDING'), take(1)).subscribe(() => this.guardar());
      return;
    }
    if (!this.formularioValido()) {
      if (this.form.controls.codigoModular.hasError('duplicado')) {
        this.dialog.error('No se pudo guardar', `El código modular ${this.form.controls.codigoModular.value.toUpperCase()} ya está registrado. Corrija el campo marcado en rojo.`);
      }
      return;
    }
    const datos: InstitucionRequest = limpiarTexto(this.form.getRawValue());
    this.enviar(this.institucionService.guardar(this.idNumerico, datos), (institucion) =>
      this.confirmarRegistro(`La institución ${institucion.nombre} se guardó correctamente.`),
    );
  }

  private codigoDisponible(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      const codigo = String(control.value ?? '').trim();
      if (!codigo) {
        return of(null);
      }
      return timer(250).pipe(
        switchMap(() => this.institucionService.existeCodigo(codigo, this.idNumerico)),
        map((existe) => (existe ? { duplicado: true } : null)),
        catchError(() => of(null)),
      );
    };
  }
}
