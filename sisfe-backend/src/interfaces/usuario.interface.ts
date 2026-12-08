import { ROL } from '../model/core/enum.model';

export interface LoginRequest {
  correo: string;
  clave: string;
}

export interface SesionResponse {
  id: number;
  nombres: string;
  apellidos: string;
  correo: string;
  rol: ROL;
  iniciales: string;
}

export interface LoginResponse {
  token: string;
  expiraEn: number;
  usuario: SesionResponse;
}

export interface UsuarioRequest {
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  clave?: string | null;
  rol: ROL;
  fechaNacimiento: string;
  telefono: string;
  especialidad?: string | null;
  colegiatura?: string | null;
  institucionId?: number | null;
}

export interface UsuarioResponse {
  id: number;
  nombres: string;
  apellidos: string;
  nombreCompleto: string;
  dni: string;
  correo: string;
  rol: ROL;
  fechaNacimiento: string;
  edad: number | null;
  telefono: string;
  especialidad: string | null;
  colegiatura: string | null;
  institucionId: number | null;
  institucionNombre: string | null;
  activo: boolean;
}
