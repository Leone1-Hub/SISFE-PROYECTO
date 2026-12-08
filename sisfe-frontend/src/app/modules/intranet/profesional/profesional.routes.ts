import { Routes } from '@angular/router';
import { salidaSeguraGuard } from '@shared/services/guards/salida-segura.guard';

export const PROFESIONAL_ROUTES: Routes = [
  {
    path: 'inicio',
    title: 'Gestión de fichas · SISFE',
    loadComponent: () => import('./views/inicio/index/index.component').then((m) => m.InicioIndexComponent),
  },
  {
    path: 'fichas/nueva',
    title: 'Nueva ficha · SISFE',
    canDeactivate: [salidaSeguraGuard],
    loadComponent: () => import('./views/fichas/edit/edit.component').then((m) => m.FichaEditComponent),
  },
  {
    path: 'fichas/:id/continuar',
    title: 'Continuar ficha · SISFE',
    canDeactivate: [salidaSeguraGuard],
    loadComponent: () => import('./views/fichas/edit/edit.component').then((m) => m.FichaEditComponent),
  },
  {
    path: 'fichas/:id',
    title: 'Expediente · SISFE',
    data: { rutaRetorno: '/profesional/inicio' },
    loadComponent: () => import('./views/fichas/detalle/detalle.component').then((m) => m.FichaDetalleComponent),
  },
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
];
