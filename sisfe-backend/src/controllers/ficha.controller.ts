import { Router } from 'express';
import { authorizedMiddleware, soloProfesional, todosLosRoles, usuarioActual } from '../middlewares/authorized.middleware';
import { HTTP_STATUS } from '../model/core/enum.model';
import { EvaluacionService } from '../services/evaluacion.service';
import { FichaService } from '../services/ficha.service';
import { manejar } from '../utils/error.handler.util';
import { HelperDate } from '../utils/helper-date.util';
import { idParam } from '../validation/common.validation';
import { calculoValidation, fichaValidation } from '../validation/ficha.validation';

const EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const router = Router();

router.use(authorizedMiddleware);

router.get(
  '/',
  todosLosRoles,
  manejar(async (req, res) => {
    res.json(await FichaService.listar(usuarioActual(req), req.query['filtro'], req.query['texto']));
  }),
);

router.get(
  '/exportar',
  todosLosRoles,
  manejar(async (req, res) => {
    const archivo = await FichaService.exportarExcel(usuarioActual(req), req.query['filtro'], req.query['texto']);
    res.attachment(`Reporte_Fichas_${HelperDate.hoyIso()}.xlsx`).type(EXCEL).send(archivo);
  }),
);

router.get(
  '/:id',
  todosLosRoles,
  idParam,
  manejar(async (req, res) => {
    res.json(await FichaService.obtener(Number(req.params['id']), usuarioActual(req)));
  }),
);

router.post(
  '/calcular',
  soloProfesional,
  calculoValidation,
  manejar(async (req, res) => {
    res.json(await EvaluacionService.calcular(req.body.respuestas));
  }),
);

router.post(
  '/',
  soloProfesional,
  fichaValidation,
  manejar(async (req, res) => {
    res.status(HTTP_STATUS.Creado).json(await FichaService.crear(req.body, usuarioActual(req)));
  }),
);

router.put(
  '/:id',
  soloProfesional,
  idParam,
  fichaValidation,
  manejar(async (req, res) => {
    res.json(await FichaService.actualizar(Number(req.params['id']), req.body, usuarioActual(req)));
  }),
);

router.delete(
  '/:id',
  soloProfesional,
  idParam,
  manejar(async (req, res) => {
    await FichaService.eliminar(Number(req.params['id']), usuarioActual(req));
    res.status(HTTP_STATUS.SinContenido).end();
  }),
);

export default router;
