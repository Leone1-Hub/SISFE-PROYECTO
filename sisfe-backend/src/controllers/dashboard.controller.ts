import { Router } from 'express';
import { authorizedMiddleware, todosLosRoles, usuarioActual } from '../middlewares/authorized.middleware';
import { DashboardService } from '../services/dashboard.service';
import { manejar } from '../utils/error.handler.util';

const router = Router();

router.get(
  '/',
  authorizedMiddleware,
  todosLosRoles,
  manejar(async (req, res) => {
    res.json(await DashboardService.resumen(usuarioActual(req)));
  }),
);

export default router;
