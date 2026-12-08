import { ROL } from '../model/core/enum.model';

export type Fila = Record<string, any>;

export interface UsuarioToken {
  id: number;
  correo: string;
  rol: ROL;
}

declare global {
  namespace Express {
    interface Request {
      usuario?: UsuarioToken;
    }
  }
}
