import captureBadRequest from '../middlewares/catch-bad-request';
import { correo, telefono, textoObligatorio } from './common.validation';

export const institucionValidation = [
  textoObligatorio('codigoModular', 20, 'Ingrese el código modular'),
  textoObligatorio('nombre', 150),
  textoObligatorio('direccion', 200),
  telefono('telefono'),
  textoObligatorio('contacto', 120),
  correo('correo'),
  captureBadRequest,
];
