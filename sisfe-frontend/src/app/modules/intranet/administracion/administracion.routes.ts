import { Routes } from '@angular/router';

export const ADMINISTRACION_ROUTES: Routes = [
  {
    path: 'panel',
    title: 'Panel de control · SISFE',
    loadComponent: () => import('./views/panel/index/index.component').then((m) => m.PanelIndexComponent),
  },
  {
    path: 'usuarios',
    title: 'Usuarios · SISFE',
    loadComponent: () => import('./views/usuarios/index/index.component').then((m) => m.UsuariosIndexComponent),
  },
  {
    path: 'usuarios/nuevo',
    title: 'Nuevo usuario · SISFE',
    loadComponent: () => import('./views/usuarios/edit/edit.component').then((m) => m.UsuarioEditComponent),
  },
  {
    path: 'usuarios/:id',
    title: 'Editar usuario · SISFE',
    loadComponent: () => import('./views/usuarios/edit/edit.component').then((m) => m.UsuarioEditComponent),
  },
  {
    path: 'instituciones',
    title: 'Instituciones · SISFE',
    loadComponent: () => import('./views/instituciones/index/index.component').then((m) => m.InstitucionesIndexComponent),
  },
  {
    path: 'instituciones/nueva',
    title: 'Nueva institución · SISFE',
    loadComponent: () => import('./views/instituciones/edit/edit.component').then((m) => m.InstitucionEditComponent),
  },
  {
    path: 'instituciones/:id',
    title: 'Editar institución · SISFE',
    loadComponent: () => import('./views/instituciones/edit/edit.component').then((m) => m.InstitucionEditComponent),
  },
  {
    path: 'banco',
    title: 'Banco de preguntas · SISFE',
    loadComponent: () => import('./views/banco/index/index.component').then((m) => m.BancoIndexComponent),
  },
  {
    path: 'banco/dimension/nueva',
    title: 'Nueva dimensión · SISFE',
    loadComponent: () => import('./views/banco/dimension-edit/dimension-edit.component').then((m) => m.DimensionEditComponent),
  },
  {
    path: 'banco/dimension/:id',
    title: 'Editar dimensión · SISFE',
    loadComponent: () => import('./views/banco/dimension-edit/dimension-edit.component').then((m) => m.DimensionEditComponent),
  },
  {
    path: 'banco/pregunta/nueva',
    title: 'Nueva pregunta · SISFE',
    loadComponent: () => import('./views/banco/pregunta-edit/pregunta-edit.component').then((m) => m.PreguntaEditComponent),
  },
  {
    path: 'banco/pregunta/:id',
    title: 'Editar pregunta · SISFE',
    loadComponent: () => import('./views/banco/pregunta-edit/pregunta-edit.component').then((m) => m.PreguntaEditComponent),
  },
  {
    path: 'fichas/:id',
    title: 'Expediente · SISFE',
    data: { rutaRetorno: '/admin/panel' },
    loadComponent: () =>
      import('../profesional/views/fichas/detalle/detalle.component').then((m) => m.FichaDetalleComponent),
  },
  { path: '', pathMatch: 'full', redirectTo: 'panel' },
];
