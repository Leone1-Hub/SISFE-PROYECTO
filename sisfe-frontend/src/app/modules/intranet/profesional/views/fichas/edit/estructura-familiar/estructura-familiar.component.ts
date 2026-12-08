import { Component, inject, input } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { PARENTESCOS } from '@shared/models/constants.model';
import { mensajeError } from '@shared/utils/form.utils';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { GrupoIntegrante, crearIntegrante } from '../../../../utils/ficha-form.utils';

@Component({
  selector: 'app-estructura-familiar',
  imports: [ReactiveFormsModule, FormFieldComponent, IconComponent],
  templateUrl: './estructura-familiar.component.html',
  styleUrl: './estructura-familiar.component.scss',
})
export class EstructuraFamiliarComponent {
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly integrantes = input.required<FormArray<GrupoIntegrante>>();
  readonly parentescos = PARENTESCOS;
  errorIntegrantes(): string {
    return mensajeError(this.integrantes(), { sinIntegrantes: 'Agregue al menos un integrante del hogar.' });
  }

  totalIngresos(): number {
    return this.integrantes().controls.reduce((total, grupo) => total + (Number(grupo.controls.ingresos.value) || 0), 0);
  }

  agregar(): void {
    this.integrantes().push(crearIntegrante(this.fb));
    this.integrantes().markAsDirty();
  }

  quitar(indice: number): void {
    this.integrantes().removeAt(indice);
    this.integrantes().markAsDirty();
  }
}
