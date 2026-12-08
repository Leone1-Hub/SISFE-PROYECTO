import { body, param } from 'express-validator';
import { MENSAJES } from '../model/core/enum.model';
import { HelperDate } from '../utils/helper-date.util';

export const textoObligatorio = (campo: string, maximo: number, mensaje: string = MENSAJES.OBLIGATORIO) =>
  body(campo)
    .isString()
    .withMessage(mensaje)
    .trim()
    .notEmpty()
    .withMessage(mensaje)
    .isLength({ max: maximo })
    .withMessage(`Debe tener como máximo ${maximo} caracteres`);

export const textoOpcional = (campo: string, maximo: number) =>
  body(campo)
    .optional({ values: 'null' })
    .isString()
    .withMessage('El valor no es válido')
    .isLength({ max: maximo })
    .withMessage(`Debe tener como máximo ${maximo} caracteres`);

export const dni = (campo: string, opcional = false) => {
  const cadena = body(campo);
  return (opcional ? cadena.optional({ values: 'falsy' }) : cadena).matches(/^\d{8}$/).withMessage(MENSAJES.DNI);
};

export const telefono = (campo: string, opcional = false) => {
  const cadena = body(campo);
  return (opcional ? cadena.optional({ values: 'falsy' }) : cadena).matches(/^\d{9}$/).withMessage(MENSAJES.TELEFONO);
};

export const correo = (campo: string) =>
  body(campo).isString().withMessage(MENSAJES.CORREO).trim().isEmail().withMessage(MENSAJES.CORREO);

export const fechaPasada = (campo: string) =>
  body(campo)
    .isISO8601({ strict: true })
    .withMessage('Seleccione una fecha válida')
    .custom((valor: string) => HelperDate.esFechaPasada(valor))
    .withMessage('Seleccione una fecha válida');

export const idParam = param('id').isInt({ min: 1 }).withMessage('Identificador no válido').toInt();
