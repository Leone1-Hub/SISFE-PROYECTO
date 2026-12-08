import { Router } from 'express';
import { authorizedMiddleware, soloAdministrador, todosLosRoles } from '../middlewares/authorized.middleware';
import { HTTP_STATUS } from '../model/core/enum.model';
import { DimensionService } from '../services/dimension.service';
import { manejar } from '../utils/error.handler.util';
import { dimensionValidation } from '../validation/banco.validation';
import { idParam } from '../validation/common.validation';

const router = Router();

router.use(authorizedMiddleware);

router.get(
  '/',
  todosLosRoles,
  manejar(async (_req, res) => {
    res.json(await DimensionService.listar());
  }),
);

router.get(
  '/:id',
  todosLosRoles,
  idParam,
  manejar(async (req, res) => {
    res.json(await DimensionService.obtener(Number(req.params['id'])));
  }),
);

router.post(
  '/',
  soloAdministrador,
  dimensionValidation,
  manejar(async (req, res) => {
    res.status(HTTP_STATUS.Creado).json(await DimensionService.crear(req.body));
  }),
);

router.put(
  '/:id',
  soloAdministrador,
  idParam,
  dimensionValidation,
  manejar(async (req, res) => {
    res.json(await DimensionService.actualizar(Number(req.params['id']), req.body));
  }),
);

router.delete(
  '/:id',
  soloAdministrador,
  idParam,
  manejar(async (req, res) => {
    await DimensionService.eliminar(Number(req.params['id']));
    res.status(HTTP_STATUS.SinContenido).end();
  }),
);

export default router;
