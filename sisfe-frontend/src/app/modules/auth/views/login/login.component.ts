import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogService } from '@shared/core/services/dialog.service';
import { extraerApiError } from '@shared/utils/http.utils';
import { Validadores } from '@shared/utils/form.utils';
import { BotonDaltonismoComponent } from '@shared/widgets/boton-daltonismo/boton-daltonismo.component';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, FormFieldComponent, IconComponent, BotonDaltonismoComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  readonly anio = new Date().getFullYear();
  readonly verClave = signal(false);
  readonly ingresando = signal(false);
  readonly error = signal('');

  readonly form = inject(FormBuilder).nonNullable.group({
    correo: ['', [Validators.required, Validadores.correo]],
    clave: ['', Validators.required],
  });

  ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ingresando.set(true);
    this.error.set('');
    this.auth.iniciarSesion(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl(this.auth.rutaInicio()),
      error: (respuesta) => {
        this.error.set(extraerApiError(respuesta).mensaje);
        this.ingresando.set(false);
      },
    });
  }

  olvideClave(): void {
    this.dialog.abrir({
      tipo: 'pregunta',
      titulo: '¿Olvidó su contraseña?',
      mensaje: 'Por seguridad, el restablecimiento lo realiza el administrador del sistema. Comuníquese con él para obtener una nueva contraseña.',
      botones: [{ texto: 'Entendido', valor: 'ok', estilo: 'primario' }],
    });
  }
}
