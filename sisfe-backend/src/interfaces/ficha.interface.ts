import { ESTADO_FICHA, NIVEL_RIESGO } from '../model/core/enum.model';
import { EvaluacionResponse, MapaRespuestas } from './evaluacion.interface';

export interface EstudianteRequest {
  nombres?: string | null;
  apellidos?: string | null;
  dni?: string | null;
  fechaNacimiento?: string | null;
  sexo?: string | null;
  nivelEducativo?: string | null;
  direccion?: string | null;
  telefono?: string | null;
}

export interface IntegranteRequest {
  nombre?: string | null;
  parentesco?: string | null;
  edad?: number | null;
  ocupacion?: string | null;
  ingresos?: number | null;
}

export interface FichaRequest {
  estudiante: EstudianteRequest;
  institucionId?: number | null;
  integrantes?: IntegranteRequest[];
  respuestas?: MapaRespuestas;
  pasoActual?: number | null;
  finalizar: boolean;
}

export interface FiltroFichas {
  profesionalId: number | null;
  estado: ESTADO_FICHA | null;
  nivel: NIVEL_RIESGO | null;
  texto: string | null;
}

export interface EstudianteResponse {
  nombres: string | null;
  apellidos: string | null;
  dni: string | null;
  fechaNacimiento: string | null;
  edad: number | null;
  sexo: string | null;
  nivelEducativo: string | null;
  direccion: string | null;
  telefono: string | null;
}

export interface IntegranteResponse {
  nombre: string;
  parentesco: string;
  edad: number | null;
  ocupacion: string | null;
  ingresos: number | null;
}

export interface RespuestaResponse {
  letra: string;
  dimension: string;
  pregunta: string;
  alternativa: string;
  puntaje: number;
  puntajeMaximo: number;
}

export interface FichaResumenResponse {
  id: number;
  estudiante: string;
  dni: string | null;
  institucion: string | null;
  profesional: string;
  estado: ESTADO_FICHA;
  pasoActual: number;
  puntajeTotal: number | null;
  puntajeMaximo: number | null;
  nivelRiesgo: NIVEL_RIESGO | null;
  nivelEtiqueta: string | null;
  fechaRegistro: string | null;
  fechaActualizacion: string | null;
  fechaFinalizacion: string | null;
}

export interface FichaDetalleResponse {
  id: number;
  estudiante: EstudianteResponse;
  institucionId: number | null;
  institucion: string | null;
  profesional: string;
  estado: ESTADO_FICHA;
  pasoActual: number;
  integrantes: IntegranteResponse[];
  respuestas: MapaRespuestas;
  detalleRespuestas: RespuestaResponse[];
  evaluacion: EvaluacionResponse | null;
  fechaRegistro: string | null;
  fechaActualizacion: string | null;
  fechaFinalizacion: string | null;
}
