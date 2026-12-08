import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BaseFormComponent } from '@shared/components/base/base-form.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SoloNumerosDirective } from '@shared/core/directives/solo-numeros.directive';
import { EdadPipe } from '@shared/core/pipes/edad.pipe';
import { ROLES, Rol } from '@shared/models/constants.model';
import { InstitucionService } from '@shared/services/institucion.service';
import { Validadores, limpiarTexto } from '@shared/utils/form.utils';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { Observable } from 'rxjs';
import { Usuario, UsuarioRequest } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';

@Component({
  selector: 'app-usuario-edit',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FormFieldComponent, IconComponent, SoloNumerosDirective, EdadPipe],
  templateUrl: './edit.component.html',
})
export class UsuarioEditComponent extends BaseFormComponent<Usuario> {
  private readonly usuarioService = inject(UsuarioService);

  protected readonly rutaListado = '/admin/usuarios';
  readonly roles = ROLES;
  readonly verClave = signal(false);
  readonly instituciones = toSignal(inject(InstitucionService).listar(), { initialValue: [] });

  readonly form = inject(FormBuilder).group({
    correo: ['', [Validators.required, Validadores.correo, Validators.maxLength(120)]],
    clave: ['', [Validators.minLength(8), Validators.maxLength(60)]],
    rol: [ROLES.PROFESIONAL as Rol, Validators.required],
    nombres: ['', Validadores.texto(80)],
    apellidos: ['', Validadores.texto(80)],
    dni: ['', [Validators.required, Validadores.dni]],
    fechaNacimiento: ['', [Validators.required, Validadores.fechaNacimiento]],
    telefono: ['', [Validators.required, Validadores.telefono]],
    especialidad: ['', Validators.maxLength(100)],
    colegiatura: ['', Validators.maxLength(20)],
    institucionId: [null as number | null],
  });

  readonly mensajes = {
    dni: { pattern: 'El DNI debe tener 8 dígitos', required: 'El DNI debe tener 8 dígitos' },
    telefono: { pattern: 'El teléfono debe tener 9 dígitos', required: 'El teléfono debe tener 9 dígitos' },
    correo: { pattern: 'El correo no es válido', required: 'Ingrese el correo' },
    clave: { required: 'La contraseña debe tener al menos 8 caracteres', minlength: 'La contraseña debe tener al menos 8 caracteres' },
  };

  constructor() {
    super();
    this.form.controls.rol.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.ajustarValidadores());
    this.ajustarValidadores();
  }

  get esProfesional(): boolean {
    return this.form.controls.rol.value === ROLES.PROFESIONAL;
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.ajustarValidadores();
  }

  protected override consultar(id: number): Observable<Usuario> {
    return this.usuarioService.obtener(id);
  }

  protected override alCargar(usuario: Usuario): void {
    this.form.patchValue({
      correo: usuario.correo,
      rol: usuario.rol,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      dni: usuario.dni,
      fechaNacimiento: usuario.fechaNacimiento,
      telefono: usuario.telefono,
      especialidad: usuario.especialidad ?? '',
      colegiatura: usuario.colegiatura ?? '',
      institucionId: usuario.institucionId ?? null,
    });
  }

  guardar(): void {
    if (!this.formularioValido()) {
      return;
    }
    const valor = limpiarTexto(this.form.getRawValue());
    const datos: UsuarioRequest = {
      nombres: valor.nombres ?? '',
      apellidos: valor.apellidos ?? '',
      dni: valor.dni ?? '',
      correo: valor.correo ?? '',
      clave: valor.clave || null,
      rol: valor.rol ?? ROLES.PROFESIONAL,
      fechaNacimiento: valor.fechaNacimiento ?? '',
      telefono: valor.telefono ?? '',
      especialidad: this.esProfesional ? valor.especialidad || null : null,
      colegiatura: this.esProfesional ? valor.colegiatura || null : null,
      institucionId: this.esProfesional ? valor.institucionId : null,
    };
    this.enviar(this.usuarioService.guardar(this.idNumerico, datos), (usuario) =>
      this.confirmarRegistro(`El usuario ${usuario.nombreCompleto} se guardó como ${usuario.rol === ROLES.PROFESIONAL ? 'Profesional' : 'Administrador'}.`),
    );
  }

  protected override reiniciar(): void {
    this.form.reset({ rol: ROLES.PROFESIONAL, institucionId: null });
  }

  private ajustarValidadores(): void {
    const especialidad = this.form.controls.especialidad;
    especialidad.setValidators(this.esProfesional ? Validadores.texto(100) : [Validators.maxLength(100)]);
    especialidad.updateValueAndValidity({ emitEvent: false });
    const clave = this.form.controls.clave;
    clave.setValidators(this.esEdicion ? [Validators.minLength(8), Validators.maxLength(60)] : [Validators.required, Validators.minLength(8), Validators.maxLength(60)]);
    clave.updateValueAndValidity({ emitEvent: false });
  }
}
