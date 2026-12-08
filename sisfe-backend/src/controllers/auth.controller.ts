import { Router } from 'express';
import { authorizedMiddleware, usuarioActual } from '../middlewares/authorized.middleware';
import { AuthService } from '../services/auth.service';
import { manejar } from '../utils/error.handler.util';
import { loginValidation } from '../validation/auth.validation';

const router = Router();

router.post(
  '/login',
  loginValidation,
  manejar(async (req, res) => {
    res.json(await AuthService.login(req.body));
  }),
);

router.get(
  '/perfil',
  authorizedMiddleware,
  manejar(async (req, res) => {
    res.json(await AuthService.perfil(usuarioActual(req).id));
  }),
);

export default router;
