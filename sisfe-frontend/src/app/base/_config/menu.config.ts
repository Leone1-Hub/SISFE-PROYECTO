import { Rol } from '@shared/models/constants.model';
import { NombreIcono } from '@shared/widgets/icon/iconos';

export interface EnlaceMenu {
  texto: string;
  ruta: string;
  icono: NombreIcono;
  exacto?: boolean;
}

export interface GrupoMenu {
  titulo: string;
  enlaces: EnlaceMenu[];
}

export const MENU: Record<Rol, GrupoMenu[]> = {
  ADMINISTRADOR: [
    {
      titulo: 'Administración',
      enlaces: [
        { texto: 'Panel de control', ruta: '/admin/panel', icono: 'panel' },
        { texto: 'Usuarios del sistema', ruta: '/admin/usuarios', icono: 'usuarios' },
      ],
    },
    {
      titulo: 'Configuración',
      enlaces: [
        { texto: 'Instituciones educativas', ruta: '/admin/instituciones', icono: 'institucion' },
        { texto: 'Banco de preguntas', ruta: '/admin/banco', icono: 'banco' },
      ],
    },
  ],
  PROFESIONAL: [
    {
      titulo: 'Profesional',
      enlaces: [
        { texto: 'Gestión de fichas', ruta: '/profesional/inicio', icono: 'panel' },
        { texto: 'Nueva ficha', ruta: '/profesional/fichas/nueva', icono: 'mas', exacto: true },
      ],
    },
  ],
};
