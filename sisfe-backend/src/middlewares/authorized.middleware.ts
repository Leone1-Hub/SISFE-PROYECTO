import { NextFunction, Request, RequestHandler, Response } from 'express';
import { UsuarioToken } from '../interfaces/core.interface';
import { ROL } from '../model/core/enum.model';
import { AuthService } from '../services/auth.service';
import { UsuarioDAO } from '../dao/usuario.dao';
import { NoAutorizadoError, ProhibidoError } from '../utils/errors';

const PREFIJO = 'Bearer ';

export async function authorizedMiddleware(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const cabecera = req.headers.authorization ?? '';
    const token = cabecera.startsWith(PREFIJO) ? AuthService.verificarToken(cabecera.slice(PREFIJO.length)) : null;
    const usuario = token ? await UsuarioDAO.obtener(token.id) : null;
    if (!usuario || !usuario.activo) {
      throw new NoAutorizadoError();
    }
    req.usuario = { id: usuario.id, correo: usuario.correo, rol: usuario.rol };
    next();
  } catch (error) {
    next(error);
  }
}

export function permitir(...roles: ROL[]): RequestHandler {
  return (req, _res, next) => {
    next(req.usuario && roles.includes(req.usuario.rol) ? undefined : new ProhibidoError());
  };
}

export function usuarioActual(req: Request): UsuarioToken {
  if (!req.usuario) {
    throw new NoAutorizadoError();
  }
  return req.usuario;
}

export const soloAdministrador = permitir(ROL.Administrador);
export const soloProfesional = permitir(ROL.Profesional);
export const todosLosRoles = permitir(ROL.Administrador, ROL.Profesional);
