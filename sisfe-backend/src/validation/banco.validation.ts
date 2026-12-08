import { body } from 'express-validator';
import captureBadRequest from '../middlewares/catch-bad-request';
import { textoObligatorio } from './common.validation';

export const dimensionValidation = [
  textoObligatorio('nombre', 120, 'Ingrese el nombre de la dimensión'),
  textoObligatorio('descripcion', 300, 'Ingrese la descripción'),
  captureBadRequest,
];

export const preguntaValidation = [
  body('dimensionId').isInt({ min: 1 }).withMessage('Seleccione la dimensión').toInt(),
  textoObligatorio('enunciado', 300, 'Ingrese el enunciado'),
  body('alternativas').isArray({ min: 2 }).withMessage('Registre al menos dos alternativas'),
  textoObligatorio('alternativas.*.texto', 200, 'Complete el texto de la alternativa'),
  body('alternativas.*.puntaje').isInt({ min: 0, max: 100 }).withMessage('El puntaje debe estar entre 0 y 100').toInt(),
  captureBadRequest,
];
