import { Router } from 'express';
import { authorizedMiddleware, soloAdministrador, todosLosRoles } from '../middlewares/authorized.middleware';
import { HTTP_STATUS } from '../model/core/enum.model';
import { InstitucionService } from '../services/institucion.service';
import { manejar } from '../utils/error.handler.util';
import { HelperConvert } from '../utils/helper-convert.util';
import { idParam } from '../validation/common.validation';
import { institucionValidation } from '../validation/institucion.validation';

const router = Router();

router.use(authorizedMiddleware);

router.get(
  '/',
  todosLosRoles,
  manejar(async (req, res) => {
    res.json(await InstitucionService.listar(req.query['texto']));
  }),
);

router.get(
  '/existe',
  todosLosRoles,
  manejar(async (req, res) => {
    const existe = await InstitucionService.existeCodigo(req.query['codigo'], HelperConvert.numero(req.query['excluirId']));
    res.json({ existe });
  }),
);

router.get(
  '/:id',
  todosLosRoles,
  idParam,
  manejar(async (req, res) => {
    res.json(await InstitucionService.obtener(Number(req.params['id'])));
  }),
);

router.post(
  '/',
  soloAdministrador,
  institucionValidation,
  manejar(async (req, res) => {
    res.status(HTTP_STATUS.Creado).json(await InstitucionService.crear(req.body));
  }),
);

router.put(
  '/:id',
  soloAdministrador,
  idParam,
  institucionValidation,
  manejar(async (req, res) => {
    res.json(await InstitucionService.actualizar(Number(req.params['id']), req.body));
  }),
);

router.delete(
  '/:id',
  soloAdministrador,
  idParam,
  manejar(async (req, res) => {
    await InstitucionService.eliminar(Number(req.params['id']));
    res.status(HTTP_STATUS.SinContenido).end();
  }),
);

export default router;
