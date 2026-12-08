import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@modules/auth/services/auth.service';
import { PATHS } from '@shared/models/paths.model';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);
  const token = auth.token();
  const esLogin = request.url.endsWith(PATHS.AUTH.LOGIN);
  const peticion = token && !esLogin ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !esLogin && auth.sesion()) {
        auth.cerrarSesion();
        toast.info('Su sesión expiró. Inicie sesión nuevamente.');
        router.navigateByUrl('/auth/login');
      }
      return throwError(() => error);
    }),
  );
};
