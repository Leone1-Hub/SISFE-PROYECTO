export interface Alternativa {
  id?: number;
  texto: string;
  puntaje: number;
  orden?: number;
}

export interface Pregunta {
  id: number;
  dimensionId: number;
  enunciado: string;
  orden: number;
  puntajeMaximo: number;
  alternativas: Alternativa[];
}

export interface Dimension {
  id: number;
  letra: string;
  nombre: string;
  descripcion: string;
  orden: number;
  puntajeMaximo: number;
  preguntas: Pregunta[];
}

export interface DimensionRequest {
  nombre: string;
  descripcion: string;
}

export interface PreguntaRequest {
  dimensionId: number;
  enunciado: string;
  alternativas: Alternativa[];
}
