import { EstadoFicha, NivelRiesgo } from './constants.model';

export interface RangoRiesgo {
  nivel: NivelRiesgo;
  etiqueta: string;
  desde: number;
  hasta: number;
  accion: string;
}

export interface ResultadoDimension {
  letra: string;
  dimension: string;
  obtenido: number;
  maximo: number;
}

export interface Evaluacion {
  resultados: ResultadoDimension[];
  puntajeTotal: number;
  puntajeMaximo: number;
  porcentaje: number;
  nivel: NivelRiesgo;
  etiqueta: string;
  accion: string;
}

export interface FichaResumen {
  id: number;
  estudiante: string;
  dni?: string;
  institucion?: string;
  profesional: string;
  estado: EstadoFicha;
  pasoActual: number;
  puntajeTotal?: number;
  puntajeMaximo?: number;
  nivelRiesgo?: NivelRiesgo;
  nivelEtiqueta?: string;
  fechaRegistro: string;
  fechaActualizacion: string;
  fechaFinalizacion?: string;
}

export interface ConteoNivel {
  nivel: NivelRiesgo;
  etiqueta: string;
  total: number;
  porcentaje: number;
}

export interface Dashboard {
  totalFichas: number;
  completas: number;
  pendientes: number;
  casosGraves: number;
  puntajeMaximo: number;
  puntajeMinimo: number;
  puntajePromedio: number;
  porNivel: ConteoNivel[];
  totalAdministradores: number;
  totalProfesionales: number;
  totalInstituciones: number;
  totalDimensiones: number;
  totalPreguntas: number;
  recientes: FichaResumen[];
}
