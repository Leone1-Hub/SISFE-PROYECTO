import { Fila } from '../interfaces/core.interface';
import { AlternativaResponse, DimensionResponse, PreguntaResponse } from '../interfaces/banco.interface';
import { HelperConvert } from '../utils/helper-convert.util';

export class AlternativaModel {
  id: number;
  preguntaId: number;
  texto: string;
  puntaje: number;
  orden: number;

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.preguntaId = Number(fila.pregunta_id);
    this.texto = fila.texto;
    this.puntaje = Number(fila.puntaje);
    this.orden = Number(fila.orden);
  }

  toResponse(): AlternativaResponse {
    return { id: this.id, texto: this.texto, puntaje: this.puntaje, orden: this.orden };
  }
}

export class PreguntaModel {
  id: number;
  dimensionId: number;
  enunciado: string;
  orden: number;
  alternativas: AlternativaModel[] = [];

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.dimensionId = Number(fila.dimension_id);
    this.enunciado = fila.enunciado;
    this.orden = Number(fila.orden);
  }

  get puntajeMaximo(): number {
    return this.alternativas.reduce((maximo, alternativa) => Math.max(maximo, alternativa.puntaje), 0);
  }

  alternativa(id: number | null | undefined): AlternativaModel | null {
    return this.alternativas.find((alternativa) => alternativa.id === Number(id)) ?? null;
  }

  toResponse(): PreguntaResponse {
    return {
      id: this.id,
      dimensionId: this.dimensionId,
      enunciado: this.enunciado,
      orden: this.orden,
      puntajeMaximo: this.puntajeMaximo,
      alternativas: this.alternativas.map((alternativa) => alternativa.toResponse()),
    };
  }
}

export class DimensionModel {
  id: number;
  nombre: string;
  descripcion: string;
  orden: number;
  preguntas: PreguntaModel[] = [];

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.nombre = fila.nombre;
    this.descripcion = fila.descripcion;
    this.orden = Number(fila.orden);
  }

  get puntajeMaximo(): number {
    return this.preguntas.reduce((total, pregunta) => total + pregunta.puntajeMaximo, 0);
  }

  toResponse(indice: number): DimensionResponse {
    return {
      id: this.id,
      letra: HelperConvert.letra(indice),
      nombre: this.nombre,
      descripcion: this.descripcion,
      orden: this.orden,
      puntajeMaximo: this.puntajeMaximo,
      preguntas: this.preguntas.map((pregunta) => pregunta.toResponse()),
    };
  }
}
