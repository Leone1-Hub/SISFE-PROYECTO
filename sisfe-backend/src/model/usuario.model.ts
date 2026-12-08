import { Fila } from '../interfaces/core.interface';
import { SesionResponse, UsuarioResponse } from '../interfaces/usuario.interface';
import { HelperConvert } from '../utils/helper-convert.util';
import { HelperDate } from '../utils/helper-date.util';
import { ROL } from './core/enum.model';

export class UsuarioModel {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  clave: string;
  rol: ROL;
  fechaNacimiento: string;
  telefono: string;
  especialidad: string | null;
  colegiatura: string | null;
  institucionId: number | null;
  institucionNombre: string | null;
  activo: boolean;

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.nombres = fila.nombres;
    this.apellidos = fila.apellidos;
    this.dni = fila.dni;
    this.correo = fila.correo;
    this.clave = fila.clave;
    this.rol = fila.rol as ROL;
    this.fechaNacimiento = fila.fecha_nacimiento;
    this.telefono = fila.telefono;
    this.especialidad = fila.especialidad ?? null;
    this.colegiatura = fila.colegiatura ?? null;
    this.institucionId = HelperConvert.numero(fila.institucion_id);
    this.institucionNombre = fila.institucion_nombre ?? null;
    this.activo = Boolean(fila.activo);
  }

  get nombreCompleto(): string {
    return `${this.nombres} ${this.apellidos}`;
  }

  toResponse(): UsuarioResponse {
    return {
      id: this.id,
      nombres: this.nombres,
      apellidos: this.apellidos,
      nombreCompleto: this.nombreCompleto,
      dni: this.dni,
      correo: this.correo,
      rol: this.rol,
      fechaNacimiento: this.fechaNacimiento,
      edad: HelperDate.edad(this.fechaNacimiento),
      telefono: this.telefono,
      especialidad: this.especialidad,
      colegiatura: this.colegiatura,
      institucionId: this.institucionId,
      institucionNombre: this.institucionNombre,
      activo: this.activo,
    };
  }

  toSesion(): SesionResponse {
    return {
      id: this.id,
      nombres: this.nombres,
      apellidos: this.apellidos,
      correo: this.correo,
      rol: this.rol,
      iniciales: HelperConvert.iniciales(this.nombres, this.apellidos),
    };
  }
}
