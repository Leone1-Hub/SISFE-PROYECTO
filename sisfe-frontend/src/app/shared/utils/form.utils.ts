import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ApiError } from '@shared/models/api.model';
import { edadDesde } from './fecha.utils';

export const Validadores = {
  dni: Validators.pattern(/^\d{8}$/),
  telefono: Validators.pattern(/^\d{9}$/),
  correo: Validators.pattern(/^[^@\s]+@[^@\s]+\.[^@\s]+$/),
  texto: (maximo: number): ValidatorFn[] => [Validators.required, Validators.maxLength(maximo), sinEspacios],
  fechaNacimiento: ((control: AbstractControl): ValidationErrors | null =>
    !control.value || edadDesde(control.value) !== null ? null : { fecha: true }) as ValidatorFn,
};

function sinEspacios(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.length > 0 && !control.value.trim() ? { required: true } : null;
}

const MENSAJES_POR_DEFECTO: Record<string, (error: unknown) => string> = {
  required: () => 'Este campo es obligatorio',
  email: () => 'El correo no es válido',
  minlength: (e) => `Debe tener al menos ${(e as { requiredLength: number }).requiredLength} caracteres`,
  maxlength: (e) => `Debe tener como máximo ${(e as { requiredLength: number }).requiredLength} caracteres`,
  min: (e) => `El valor mínimo es ${(e as { min: number }).min}`,
  pattern: () => 'El formato no es válido',
  fecha: () => 'Seleccione una fecha válida',
};

export function mensajeError(control: AbstractControl | null, personalizados: Record<string, string> = {}): string {
  if (!control?.errors || !(control.touched || control.dirty)) {
    return '';
  }
  const [clave, valor] = Object.entries(control.errors)[0];
  if (clave === 'servidor') {
    return String(valor);
  }
  return personalizados[clave] ?? MENSAJES_POR_DEFECTO[clave]?.(valor) ?? 'Valor no válido';
}

export function aplicarErroresServidor(form: FormGroup, error: ApiError): void {
  Object.entries(error.errores).forEach(([campo, mensaje]) => {
    const control = form.get(campo);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), servidor: mensaje });
      control.markAsTouched();
    }
  });
}

export function enfocarPrimerError(): void {
  setTimeout(() => {
    const campo = document.querySelector<HTMLElement>('.con-error input, .con-error select, .con-error textarea, .control.ng-invalid.ng-touched');
    campo?.focus();
    campo?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

export function limpiarTexto<T extends Record<string, unknown>>(valor: T): T {
  return Object.fromEntries(
    Object.entries(valor).map(([clave, dato]) => [clave, typeof dato === 'string' ? dato.trim() : dato]),
  ) as T;
}
