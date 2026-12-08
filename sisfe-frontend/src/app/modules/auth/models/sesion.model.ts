import { Rol } from '@shared/models/constants.model';

export interface UsuarioSesion {
  id: number;
  nombres: string;
  apellidos: string;
  correo: string;
  rol: Rol;
  iniciales: string;
}

export interface Sesion {
  token: string;
  expiraEn: number;
  usuario: UsuarioSesion;
}

export interface SesionGuardada extends Sesion {
  expiraEl: number;
}

export interface LoginRequest {
  correo: string;
  clave: string;
}
