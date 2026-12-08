import { Router } from 'express';
import { authorizedMiddleware, todosLosRoles } from '../middlewares/authorized.middleware';
import { EvaluacionService } from '../services/evaluacion.service';
import { manejar } from '../utils/error.handler.util';

const router = Router();

router.get(
  '/',
  authorizedMiddleware,
  todosLosRoles,
  manejar(async (_req, res) => {
    res.json(await EvaluacionService.listarRangos());
  }),
);

export default router;
