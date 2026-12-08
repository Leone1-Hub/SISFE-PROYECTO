export interface AlternativaRequest {
  texto: string;
  puntaje: number;
}

export interface DimensionRequest {
  nombre: string;
  descripcion: string;
}

export interface PreguntaRequest {
  dimensionId: number;
  enunciado: string;
  alternativas: AlternativaRequest[];
}

export interface AlternativaResponse {
  id: number;
  texto: string;
  puntaje: number;
  orden: number;
}

export interface PreguntaResponse {
  id: number;
  dimensionId: number;
  enunciado: string;
  orden: number;
  puntajeMaximo: number;
  alternativas: AlternativaResponse[];
}

export interface DimensionResponse {
  id: number;
  letra: string;
  nombre: string;
  descripcion: string;
  orden: number;
  puntajeMaximo: number;
  preguntas: PreguntaResponse[];
}
