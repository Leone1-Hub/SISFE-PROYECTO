import { HTTP_STATUS } from '../model/core/enum.model';

export class AppError extends Error {
  readonly status: number;
  readonly errores: Record<string, string>;

  constructor(status: number, mensaje: string, errores: Record<string, string> = {}) {
    super(mensaje);
    this.status = status;
    this.errores = errores;
  }
}

export class ReglaNegocioError extends AppError {
  constructor(mensaje: string, errores: Record<string, string> = {}) {
    super(HTTP_STATUS.Conflicto, mensaje, errores);
  }

  static campo(mensaje: string, campo: string, detalle: string): ReglaNegocioError {
    return new ReglaNegocioError(mensaje, { [campo]: detalle });
  }
}

export class NoEncontradoError extends AppError {
  constructor(recurso: string, id: number) {
    super(HTTP_STATUS.NoEncontrado, `${recurso} con id ${id} no existe`);
  }
}

export function requerido<T>(valor: T | null, recurso: string, id: number): T {
  if (valor === null) {
    throw new NoEncontradoError(recurso, id);
  }
  return valor;
}

export class NoAutorizadoError extends AppError {
  constructor(mensaje = 'Su sesión expiró. Inicie sesión nuevamente') {
    super(HTTP_STATUS.NoAutorizado, mensaje);
  }
}

export class ProhibidoError extends AppError {
  constructor(mensaje = 'No tiene permisos para realizar esta acción') {
    super(HTTP_STATUS.Prohibido, mensaje);
  }
}
