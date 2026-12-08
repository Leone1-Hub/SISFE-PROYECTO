import { Router } from 'express';
import { authorizedMiddleware, soloAdministrador, usuarioActual } from '../middlewares/authorized.middleware';
import { HTTP_STATUS, ROL } from '../model/core/enum.model';
import { UsuarioService } from '../services/usuario.service';
import { manejar } from '../utils/error.handler.util';
import { idParam } from '../validation/common.validation';
import { estadoValidation, usuarioValidation } from '../validation/usuario.validation';

const router = Router();

router.use(authorizedMiddleware, soloAdministrador);

router.get(
  '/',
  manejar(async (req, res) => {
    const rol = Object.values(ROL).find((valor) => valor === req.query['rol']) ?? null;
    res.json(await UsuarioService.listar(rol, req.query['texto']));
  }),
);

router.get(
  '/:id',
  idParam,
  manejar(async (req, res) => {
    res.json(await UsuarioService.obtener(Number(req.params['id'])));
  }),
);

router.post(
  '/',
  usuarioValidation,
  manejar(async (req, res) => {
    res.status(HTTP_STATUS.Creado).json(await UsuarioService.crear(req.body));
  }),
);

router.put(
  '/:id',
  idParam,
  usuarioValidation,
  manejar(async (req, res) => {
    res.json(await UsuarioService.actualizar(Number(req.params['id']), req.body));
  }),
);

router.patch(
  '/:id/estado',
  estadoValidation,
  manejar(async (req, res) => {
    res.json(await UsuarioService.cambiarEstado(Number(req.params['id']), Boolean(req.body.activo), usuarioActual(req).id));
  }),
);

router.delete(
  '/:id',
  idParam,
  manejar(async (req, res) => {
    await UsuarioService.eliminar(Number(req.params['id']), usuarioActual(req).id);
    res.status(HTTP_STATUS.SinContenido).end();
  }),
);

export default router;
