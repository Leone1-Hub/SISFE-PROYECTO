import captureBadRequest from '../middlewares/catch-bad-request';
import { textoObligatorio } from './common.validation';

export const loginValidation = [
  textoObligatorio('correo', 120, 'Ingrese su correo'),
  textoObligatorio('clave', 60, 'Ingrese su contraseña'),
  captureBadRequest,
];
