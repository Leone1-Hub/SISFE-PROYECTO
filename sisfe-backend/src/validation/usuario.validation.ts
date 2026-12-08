import { body } from 'express-validator';
import captureBadRequest from '../middlewares/catch-bad-request';
import { ROL } from '../model/core/enum.model';
import { correo, dni, fechaPasada, idParam, telefono, textoObligatorio, textoOpcional } from './common.validation';

export const usuarioValidation = [
  textoObligatorio('nombres', 80, 'Ingrese los nombres'),
  textoObligatorio('apellidos', 80, 'Ingrese los apellidos'),
  dni('dni'),
  correo('correo'),
  body('clave')
    .optional({ values: 'falsy' })
    .isString()
    .isLength({ min: 8, max: 60 })
    .withMessage('La contraseña debe tener al menos 8 caracteres'),
  body('rol').isIn(Object.values(ROL)).withMessage('Seleccione el rol'),
  fechaPasada('fechaNacimiento'),
  telefono('telefono'),
  textoOpcional('especialidad', 100),
  textoOpcional('colegiatura', 20),
  body('institucionId').optional({ values: 'null' }).isInt({ min: 1 }).toInt(),
  captureBadRequest,
];

export const estadoValidation = [idParam, body('activo').isBoolean().withMessage('Indique el estado'), captureBadRequest];
