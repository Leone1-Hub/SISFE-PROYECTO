import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '@shared/models/constants.model';
import { AuthService } from './auth.service';

export function rolGuard(rol: Rol): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const usuario = auth.sesion();
    if (!usuario) {
      return router.parseUrl('/auth/login');
    }
    return usuario.rol === rol ? true : router.parseUrl(auth.rutaInicio());
  };
}

export const sinSesionGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.sesion() ? inject(Router).parseUrl(auth.rutaInicio()) : true;
};
