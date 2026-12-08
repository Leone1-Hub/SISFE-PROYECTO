import { EstadoFicha } from '@shared/models/constants.model';
import { Evaluacion } from '@shared/models/evaluacion.model';

export interface Estudiante {
  nombres: string | null;
  apellidos: string | null;
  dni: string | null;
  fechaNacimiento: string | null;
  edad?: number | null;
  sexo: string | null;
  nivelEducativo: string | null;
  direccion: string | null;
  telefono: string | null;
}

export interface Integrante {
  nombre: string;
  parentesco: string;
  edad: number | null;
  ocupacion: string | null;
  ingresos: number | null;
}

export interface RespuestaDetalle {
  letra: string;
  dimension: string;
  pregunta: string;
  alternativa: string;
  puntaje: number;
  puntajeMaximo: number;
}

export type MapaRespuestas = Record<string, number>;

export interface FichaDetalle {
  id: number;
  estudiante: Estudiante;
  institucionId?: number;
  institucion?: string;
  profesional: string;
  estado: EstadoFicha;
  pasoActual: number;
  integrantes: Integrante[];
  respuestas: MapaRespuestas;
  detalleRespuestas: RespuestaDetalle[];
  evaluacion?: Evaluacion;
  fechaRegistro: string;
  fechaActualizacion: string;
  fechaFinalizacion?: string;
}

export interface FichaRequest {
  estudiante: Estudiante;
  institucionId: number | null;
  integrantes: Integrante[];
  respuestas: MapaRespuestas;
  pasoActual: number;
  finalizar: boolean;
}
