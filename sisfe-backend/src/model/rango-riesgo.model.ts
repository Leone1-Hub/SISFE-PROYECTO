import { Fila } from '../interfaces/core.interface';
import { RangoRiesgoResponse } from '../interfaces/evaluacion.interface';
import { NIVEL_ETIQUETA, NIVEL_RIESGO } from './core/enum.model';

export class RangoRiesgoModel {
  id: number;
  nivel: NIVEL_RIESGO;
  desde: number;
  hasta: number;
  accion: string;

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.nivel = fila.nivel as NIVEL_RIESGO;
    this.desde = Number(fila.porcentaje_desde);
    this.hasta = Number(fila.porcentaje_hasta);
    this.accion = fila.accion;
  }

  incluye(porcentaje: number): boolean {
    return porcentaje >= this.desde && porcentaje <= this.hasta;
  }

  toResponse(): RangoRiesgoResponse {
    return {
      nivel: this.nivel,
      etiqueta: NIVEL_ETIQUETA[this.nivel],
      desde: this.desde,
      hasta: this.hasta,
      accion: this.accion,
    };
  }
}
