import { NextFunction, Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { HTTP_STATUS, MENSAJES } from '../model/core/enum.model';
import { ApiErrorModel } from '../model/core/response.model';

export default function captureBadRequest(req: Request, res: Response, next: NextFunction): void {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) {
    next();
    return;
  }
  const errores: Record<string, string> = {};
  resultado.array().forEach((error) => {
    const campo = error.type === 'field' ? error.path : 'general';
    errores[campo] ??= String(error.msg);
  });
  res.status(HTTP_STATUS.SolicitudIncorrecta).json(new ApiErrorModel(HTTP_STATUS.SolicitudIncorrecta, MENSAJES.REVISE_DATOS, errores));
}
