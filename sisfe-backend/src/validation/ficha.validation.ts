import { body } from 'express-validator';
import captureBadRequest from '../middlewares/catch-bad-request';
import { dni, telefono, textoOpcional } from './common.validation';

export const fichaValidation = [
  body('estudiante').isObject().withMessage('Ingrese los datos del estudiante'),
  textoOpcional('estudiante.nombres', 80),
  textoOpcional('estudiante.apellidos', 80),
  dni('estudiante.dni', true),
  body('estudiante.fechaNacimiento').optional({ values: 'falsy' }).isISO8601({ strict: true }).withMessage('Seleccione una fecha válida'),
  textoOpcional('estudiante.sexo', 30),
  textoOpcional('estudiante.nivelEducativo', 30),
  textoOpcional('estudiante.direccion', 200),
  telefono('estudiante.telefono', true),
  body('institucionId').optional({ values: 'null' }).isInt({ min: 1 }).toInt(),
  body('integrantes').optional().isArray(),
  textoOpcional('integrantes.*.nombre', 150),
  textoOpcional('integrantes.*.parentesco', 40),
  body('integrantes.*.edad').optional({ values: 'null' }).isInt({ min: 0, max: 120 }).withMessage('La edad no es válida').toInt(),
  body('integrantes.*.ingresos').optional({ values: 'null' }).isFloat({ min: 0 }).withMessage('Los ingresos no son válidos').toFloat(),
  body('respuestas').optional().isObject(),
  body('pasoActual').optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
  body('finalizar').optional().isBoolean().toBoolean(),
  captureBadRequest,
];

export const calculoValidation = [body('respuestas').optional().isObject(), captureBadRequest];
