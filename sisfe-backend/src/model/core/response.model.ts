export class ApiErrorModel {
  status: number;
  mensaje: string;
  errores: Record<string, string>;
  fecha: string;

  constructor(status: number, mensaje: string, errores: Record<string, string> = {}) {
    this.status = status;
    this.mensaje = mensaje;
    this.errores = errores;
    this.fecha = new Date().toISOString();
  }
}
