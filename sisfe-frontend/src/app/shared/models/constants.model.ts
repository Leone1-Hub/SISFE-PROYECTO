export const ROLES = {
  ADMINISTRADOR: 'ADMINISTRADOR',
  PROFESIONAL: 'PROFESIONAL',
} as const;

export type Rol = (typeof ROLES)[keyof typeof ROLES];

export const ROL_ETIQUETA: Record<Rol, string> = {
  ADMINISTRADOR: 'Administrador',
  PROFESIONAL: 'Profesional',
};

export const RUTA_INICIO: Record<Rol, string> = {
  ADMINISTRADOR: '/admin/panel',
  PROFESIONAL: '/profesional/inicio',
};

export type NivelRiesgo = 'BAJO' | 'MODERADO' | 'SEVERO' | 'CRITICO';

export type EstadoFicha = 'PENDIENTE' | 'COMPLETA';

export const NIVELES_RIESGO: { valor: NivelRiesgo; etiqueta: string }[] = [
  { valor: 'BAJO', etiqueta: 'Bajo' },
  { valor: 'MODERADO', etiqueta: 'Moderado' },
  { valor: 'SEVERO', etiqueta: 'Severo' },
  { valor: 'CRITICO', etiqueta: 'Crítico' },
];

export const SEXOS = ['Femenino', 'Masculino', 'Prefiero no decirlo'];

export const NIVELES_EDUCATIVOS = ['Inicial', 'Primaria', 'Secundaria', 'Técnico', 'Universidad'];

export const PARENTESCOS = ['Padre', 'Madre', 'Hermano(a)', 'Abuelo(a)', 'Tío(a)', 'Tutor(a)', 'Otro'];

export const ALTERNATIVAS_FRECUENCIA = [
  { texto: 'Siempre', puntaje: 0 },
  { texto: 'Casi siempre', puntaje: 1 },
  { texto: 'Algunas veces', puntaje: 2 },
  { texto: 'Casi nunca', puntaje: 3 },
];

export const STORAGE_KEYS = {
  SESION: 'sisfe.sesion',
  DALTONISMO: 'sisfe.daltonismo',
} as const;
