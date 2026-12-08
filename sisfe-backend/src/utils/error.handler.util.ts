import { NextFunction, Request, RequestHandler, Response } from 'express';
import { HTTP_STATUS } from '../model/core/enum.model';
import { ApiErrorModel } from '../model/core/response.model';
import { AppError } from './errors';
import { Logger } from './logger.util';

export const manejar =
  (accion: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    accion(req, res).catch(next);
  };

export function rutaNoEncontrada(_req: Request, res: Response): void {
  res.status(HTTP_STATUS.NoEncontrado).json(new ApiErrorModel(HTTP_STATUS.NoEncontrado, 'Recurso no encontrado'));
}

export function manejarErrores(error: any, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof AppError) {
    res.status(error.status).json(new ApiErrorModel(error.status, error.message, error.errores));
    return;
  }
  if (error?.type === 'entity.parse.failed') {
    res.status(HTTP_STATUS.SolicitudIncorrecta).json(new ApiErrorModel(HTTP_STATUS.SolicitudIncorrecta, 'El formato de la solicitud no es válido'));
    return;
  }
  if (['ER_DUP_ENTRY', 'ER_ROW_IS_REFERENCED_2', 'ER_NO_REFERENCED_ROW_2'].includes(error?.code)) {
    Logger.advertencia(`Violación de integridad: ${error.sqlMessage}`);
    res.status(HTTP_STATUS.Conflicto).json(new ApiErrorModel(HTTP_STATUS.Conflicto, 'El registro está relacionado con otros datos o ya existe'));
    return;
  }
  Logger.error('Error no controlado', error);
  res.status(HTTP_STATUS.ErrorInterno).json(new ApiErrorModel(HTTP_STATUS.ErrorInterno, 'Ocurrió un error inesperado. Intente nuevamente'));
}
