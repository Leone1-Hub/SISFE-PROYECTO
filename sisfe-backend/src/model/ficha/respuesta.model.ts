import { Fila } from '../../interfaces/core.interface';
import { RespuestaResponse } from '../../interfaces/ficha.interface';
import { HelperConvert } from '../../utils/helper-convert.util';
import { AlternativaModel, DimensionModel, PreguntaModel } from '../banco.model';

export class RespuestaModel {
  preguntaId: number;
  alternativaId: number;
  dimensionNombre: string;
  dimensionOrden: number;
  preguntaEnunciado: string;
  preguntaOrden: number;
  alternativaTexto: string;
  puntaje: number;
  puntajeMaximo: number;

  constructor(fila: Fila) {
    this.preguntaId = Number(fila.pregunta_id);
    this.alternativaId = Number(fila.alternativa_id);
    this.dimensionNombre = fila.dimension_nombre;
    this.dimensionOrden = Number(fila.dimension_orden);
    this.preguntaEnunciado = fila.pregunta_enunciado;
    this.preguntaOrden = Number(fila.pregunta_orden);
    this.alternativaTexto = fila.alternativa_texto;
    this.puntaje = Number(fila.puntaje);
    this.puntajeMaximo = Number(fila.puntaje_maximo);
  }

  static snapshot(dimension: DimensionModel, indice: number, pregunta: PreguntaModel, alternativa: AlternativaModel): RespuestaModel {
    return new RespuestaModel({
      pregunta_id: pregunta.id,
      alternativa_id: alternativa.id,
      dimension_nombre: dimension.nombre,
      dimension_orden: indice,
      pregunta_enunciado: pregunta.enunciado,
      pregunta_orden: pregunta.orden,
      alternativa_texto: alternativa.texto,
      puntaje: alternativa.puntaje,
      puntaje_maximo: pregunta.puntajeMaximo,
    });
  }

  toResponse(): RespuestaResponse {
    return {
      letra: HelperConvert.letra(this.dimensionOrden),
      dimension: this.dimensionNombre,
      pregunta: this.preguntaEnunciado,
      alternativa: this.alternativaTexto,
      puntaje: this.puntaje,
      puntajeMaximo: this.puntajeMaximo,
    };
  }
}
