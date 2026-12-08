import { Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SoloNumerosDirective } from '@shared/core/directives/solo-numeros.directive';
import { EdadPipe } from '@shared/core/pipes/edad.pipe';
import { NIVELES_EDUCATIVOS, SEXOS } from '@shared/models/constants.model';
import { Institucion } from '@shared/models/institucion.model';
import { hoyIso } from '@shared/utils/fecha.utils';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { FormularioFicha } from '../../../../utils/ficha-form.utils';

@Component({
  selector: 'app-datos-generales',
  imports: [ReactiveFormsModule, FormFieldComponent, SoloNumerosDirective, EdadPipe],
  templateUrl: './datos-generales.component.html',
})
export class DatosGeneralesComponent {
  readonly grupo = input.required<FormularioFicha['controls']['estudiante']>();
  readonly institucion = input.required<FormControl<number | null>>();
  readonly instituciones = input.required<Institucion[]>();

  readonly sexos = SEXOS;
  readonly nivelesEducativos = NIVELES_EDUCATIVOS;
  readonly hoy = hoyIso();
  readonly mensajes = {
    dni: { required: 'El DNI debe tener 8 dígitos', pattern: 'El DNI debe tener 8 dígitos' },
    telefono: { pattern: 'El teléfono debe tener 9 dígitos' },
  };

  control(nombre: string): FormControl {
    return (this.grupo() as FormGroup).get(nombre) as FormControl;
  }
}
