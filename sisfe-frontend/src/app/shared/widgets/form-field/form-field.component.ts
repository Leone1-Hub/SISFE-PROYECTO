import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { mensajeError } from '@shared/utils/form.utils';

@Component({
  selector: 'app-form-field',
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
  host: {
    class: 'campo',
    '[class.con-error]': '!!error()',
  },
})
export class FormFieldComponent {
  readonly etiqueta = input('');
  readonly campoId = input('');
  readonly control = input<AbstractControl | null>(null);
  readonly ayuda = input('');
  readonly requerido = input(false);
  readonly mensajes = input<Record<string, string>>({});

  error(): string {
    return mensajeError(this.control(), this.mensajes());
  }
}
