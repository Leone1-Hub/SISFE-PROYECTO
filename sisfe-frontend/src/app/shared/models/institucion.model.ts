export interface Institucion {
  id: number;
  codigoModular: string;
  nombre: string;
  direccion: string;
  telefono: string;
  contacto: string;
  correo: string;
}

export type InstitucionRequest = Omit<Institucion, 'id'>;
