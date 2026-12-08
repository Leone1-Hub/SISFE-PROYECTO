import { Rol } from '@shared/models/constants.model';

export interface Usuario {
  id: number;
  nombres: string;
  apellidos: string;
  nombreCompleto: string;
  dni: string;
  correo: string;
  rol: Rol;
  fechaNacimiento: string;
  edad?: number;
  telefono: string;
  especialidad?: string;
  colegiatura?: string;
  institucionId?: number;
  institucionNombre?: string;
  activo: boolean;
}

export interface UsuarioRequest {
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  clave: string | null;
  rol: Rol;
  fechaNacimiento: string;
  telefono: string;
  especialidad: string | null;
  colegiatura: string | null;
  institucionId: number | null;
}
