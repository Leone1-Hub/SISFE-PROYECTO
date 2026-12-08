import { Fila } from '../interfaces/core.interface';
import { InstitucionResponse } from '../interfaces/institucion.interface';

export class InstitucionModel {
  id: number;
  codigoModular: string;
  nombre: string;
  direccion: string;
  telefono: string;
  contacto: string;
  correo: string;

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.codigoModular = fila.codigo_modular;
    this.nombre = fila.nombre;
    this.direccion = fila.direccion;
    this.telefono = fila.telefono;
    this.contacto = fila.contacto;
    this.correo = fila.correo;
  }

  toResponse(): InstitucionResponse {
    return {
      id: this.id,
      codigoModular: this.codigoModular,
      nombre: this.nombre,
      direccion: this.direccion,
      telefono: this.telefono,
      contacto: this.contacto,
      correo: this.correo,
    };
  }
}
