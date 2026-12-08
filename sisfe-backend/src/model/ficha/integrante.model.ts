import { Fila } from '../../interfaces/core.interface';
import { IntegranteRequest, IntegranteResponse } from '../../interfaces/ficha.interface';
import { HelperConvert } from '../../utils/helper-convert.util';

export class IntegranteModel {
  nombre: string;
  parentesco: string;
  edad: number | null;
  ocupacion: string | null;
  ingresos: number | null;

  constructor(fila: Fila) {
    this.nombre = fila.nombre;
    this.parentesco = fila.parentesco;
    this.edad = HelperConvert.numero(fila.edad);
    this.ocupacion = fila.ocupacion ?? null;
    this.ingresos = HelperConvert.numero(fila.ingresos);
  }

  static desdeRequest(request: IntegranteRequest): IntegranteModel {
    return new IntegranteModel({
      nombre: HelperConvert.texto(request.nombre, '(sin nombre)'),
      parentesco: HelperConvert.texto(request.parentesco, 'Otro'),
      edad: request.edad,
      ocupacion: HelperConvert.limpiar(request.ocupacion),
      ingresos: request.ingresos,
    });
  }

  toResponse(): IntegranteResponse {
    return {
      nombre: this.nombre,
      parentesco: this.parentesco,
      edad: this.edad,
      ocupacion: this.ocupacion,
      ingresos: this.ingresos,
    };
  }
}
