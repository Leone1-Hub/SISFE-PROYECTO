import { Routes } from '@angular/router';
import { LayoutComponent } from '@base/_layout/layout.component';
import { rolGuard, sinSesionGuard } from '@modules/auth/services/auth.guard';
import { ROLES } from '@shared/models/constants.model';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [sinSesionGuard],
    loadChildren: () => import('@modules/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'admin',
    component: LayoutComponent,
    canActivate: [rolGuard(ROLES.ADMINISTRADOR)],
    loadChildren: () =>
      import('@modules/intranet/administracion/administracion.routes').then((m) => m.ADMINISTRACION_ROUTES),
  },
  {
    path: 'profesional',
    component: LayoutComponent,
    canActivate: [rolGuard(ROLES.PROFESIONAL)],
    loadChildren: () => import('@modules/intranet/profesional/profesional.routes').then((m) => m.PROFESIONAL_ROUTES),
  },
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: '**', redirectTo: 'auth/login' },
];
