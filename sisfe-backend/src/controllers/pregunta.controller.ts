import { Router } from 'express';
import { authorizedMiddleware, soloAdministrador } from '../middlewares/authorized.middleware';
import { HTTP_STATUS } from '../model/core/enum.model';
import { PreguntaService } from '../services/pregunta.service';
import { manejar } from '../utils/error.handler.util';
import { preguntaValidation } from '../validation/banco.validation';
import { idParam } from '../validation/common.validation';

const router = Router();

router.use(authorizedMiddleware, soloAdministrador);

router.get(
  '/:id',
  idParam,
  manejar(async (req, res) => {
    res.json(await PreguntaService.obtener(Number(req.params['id'])));
  }),
);

router.post(
  '/',
  preguntaValidation,
  manejar(async (req, res) => {
    res.status(HTTP_STATUS.Creado).json(await PreguntaService.crear(req.body));
  }),
);

router.put(
  '/:id',
  idParam,
  preguntaValidation,
  manejar(async (req, res) => {
    res.json(await PreguntaService.actualizar(Number(req.params['id']), req.body));
  }),
);

router.delete(
  '/:id',
  idParam,
  manejar(async (req, res) => {
    await PreguntaService.eliminar(Number(req.params['id']));
    res.status(HTTP_STATUS.SinContenido).end();
  }),
);

export default router;
