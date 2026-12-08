export interface InstitucionRequest {
  codigoModular: string;
  nombre: string;
  direccion: string;
  telefono: string;
  contacto: string;
  correo: string;
}

export interface InstitucionResponse extends InstitucionRequest {
  id: number;
}
