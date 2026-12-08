import { NIVEL_RIESGO } from '../model/core/enum.model';
import { FichaResumenResponse } from './ficha.interface';

export type MapaRespuestas = Record<string, number>;

export interface CalculoRequest {
  respuestas: MapaRespuestas;
}

export interface RangoRiesgoResponse {
  nivel: NIVEL_RIESGO;
  etiqueta: string;
  desde: number;
  hasta: number;
  accion: string;
}

export interface ResultadoDimensionResponse {
  letra: string;
  dimension: string;
  obtenido: number;
  maximo: number;
}

export interface EvaluacionResponse {
  resultados: ResultadoDimensionResponse[];
  puntajeTotal: number;
  puntajeMaximo: number;
  porcentaje: number;
  nivel: NIVEL_RIESGO;
  etiqueta: string;
  accion: string;
}

export interface ConteoNivelResponse {
  nivel: NIVEL_RIESGO;
  etiqueta: string;
  total: number;
  porcentaje: number;
}

export interface DashboardResponse {
  totalFichas: number;
  completas: number;
  pendientes: number;
  casosGraves: number;
  puntajeMaximo: number;
  puntajeMinimo: number;
  puntajePromedio: number;
  porNivel: ConteoNivelResponse[];
  totalAdministradores: number;
  totalProfesionales: number;
  totalInstituciones: number;
  totalDimensiones: number;
  totalPreguntas: number;
  recientes: FichaResumenResponse[];
}
