import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BaseFormComponent } from '@shared/components/base/base-form.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { Dimension } from '@shared/models/banco.model';
import { DimensionService } from '@shared/services/dimension.service';
import { Validadores, limpiarTexto } from '@shared/utils/form.utils';
import { letra } from '@shared/utils/texto.utils';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-dimension-edit',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FormFieldComponent, IconComponent],
  templateUrl: './dimension-edit.component.html',
})
export class DimensionEditComponent extends BaseFormComponent<Dimension> {
  private readonly dimensionService = inject(DimensionService);
  private readonly dimensiones = toSignal(this.dimensionService.listar(), { initialValue: [] });

  protected readonly rutaListado = '/admin/banco';

  readonly orden = computed(() => {
    const existente = this.dimensiones().find((d) => d.id === this.idNumerico);
    if (existente) {
      return `${existente.letra} (${existente.orden})`;
    }
    const total = this.dimensiones().length;
    return `${letra(total)} (${total + 1})`;
  });

  readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', Validadores.texto(120)],
    descripcion: ['', Validadores.texto(300)],
  });

  protected override consultar(id: number): Observable<Dimension> {
    return this.dimensionService.obtener(id);
  }

  protected override alCargar(dimension: Dimension): void {
    this.form.patchValue({ nombre: dimension.nombre, descripcion: dimension.descripcion });
  }

  guardar(): void {
    if (!this.formularioValido()) {
      return;
    }
    this.enviar(this.dimensionService.guardar(this.idNumerico, limpiarTexto(this.form.getRawValue())), (dimension) =>
      this.confirmarRegistro(`La dimensión ${dimension.nombre} se guardó correctamente.`, false),
    );
  }
}
