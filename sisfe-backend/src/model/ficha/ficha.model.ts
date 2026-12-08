import { Fila } from '../../interfaces/core.interface';
import { EvaluacionResponse } from '../../interfaces/evaluacion.interface';
import { EstudianteRequest, EstudianteResponse, FichaDetalleResponse, FichaResumenResponse } from '../../interfaces/ficha.interface';
import { HelperConvert } from '../../utils/helper-convert.util';
import { HelperDate } from '../../utils/helper-date.util';
import { ESTADO_FICHA, NIVEL_ETIQUETA, NIVEL_RIESGO } from '../core/enum.model';
import { IntegranteModel } from './integrante.model';
import { RespuestaModel } from './respuesta.model';

export class EstudianteModel {
  nombres: string | null;
  apellidos: string | null;
  dni: string | null;
  fechaNacimiento: string | null;
  sexo: string | null;
  nivelEducativo: string | null;
  direccion: string | null;
  telefono: string | null;

  constructor(datos: EstudianteRequest) {
    this.nombres = HelperConvert.limpiar(datos.nombres);
    this.apellidos = HelperConvert.limpiar(datos.apellidos);
    this.dni = HelperConvert.limpiar(datos.dni);
    this.fechaNacimiento = HelperConvert.limpiar(datos.fechaNacimiento);
    this.sexo = HelperConvert.limpiar(datos.sexo);
    this.nivelEducativo = HelperConvert.limpiar(datos.nivelEducativo);
    this.direccion = HelperConvert.limpiar(datos.direccion);
    this.telefono = HelperConvert.limpiar(datos.telefono);
  }

  get nombreCompleto(): string {
    return `${this.nombres ?? ''} ${this.apellidos ?? ''}`.trim();
  }

  toResponse(): EstudianteResponse {
    return {
      nombres: this.nombres,
      apellidos: this.apellidos,
      dni: this.dni,
      fechaNacimiento: this.fechaNacimiento,
      edad: HelperDate.edad(this.fechaNacimiento),
      sexo: this.sexo,
      nivelEducativo: this.nivelEducativo,
      direccion: this.direccion,
      telefono: this.telefono,
    };
  }
}

export class FichaModel {
  id: number;
  estudiante: EstudianteModel;
  institucionId: number | null;
  institucionNombre: string | null;
  profesionalId: number;
  profesionalNombre: string;
  estado: ESTADO_FICHA;
  pasoActual: number;
  puntajeTotal: number | null;
  puntajeMaximo: number | null;
  nivelRiesgo: NIVEL_RIESGO | null;
  fechaCreacion: string | null;
  fechaActualizacion: string | null;
  fechaFinalizacion: string | null;

  constructor(fila: Fila) {
    this.id = Number(fila.id);
    this.estudiante = new EstudianteModel({
      nombres: fila.estudiante_nombres,
      apellidos: fila.estudiante_apellidos,
      dni: fila.estudiante_dni,
      fechaNacimiento: fila.estudiante_fecha_nacimiento,
      sexo: fila.estudiante_sexo,
      nivelEducativo: fila.estudiante_nivel_educativo,
      direccion: fila.estudiante_direccion,
      telefono: fila.estudiante_telefono,
    });
    this.institucionId = HelperConvert.numero(fila.institucion_id);
    this.institucionNombre = fila.institucion_nombre ?? null;
    this.profesionalId = Number(fila.profesional_id);
    this.profesionalNombre = fila.profesional_nombre ?? '';
    this.estado = fila.estado as ESTADO_FICHA;
    this.pasoActual = Number(fila.paso_actual ?? 0);
    this.puntajeTotal = HelperConvert.numero(fila.puntaje_total);
    this.puntajeMaximo = HelperConvert.numero(fila.puntaje_maximo);
    this.nivelRiesgo = (fila.nivel_riesgo as NIVEL_RIESGO) ?? null;
    this.fechaCreacion = HelperDate.aIso(fila.fecha_creacion);
    this.fechaActualizacion = HelperDate.aIso(fila.fecha_actualizacion);
    this.fechaFinalizacion = HelperDate.aIso(fila.fecha_finalizacion);
  }

  get completa(): boolean {
    return this.estado === ESTADO_FICHA.Completa;
  }

  toResumen(): FichaResumenResponse {
    return {
      id: this.id,
      estudiante: this.estudiante.nombreCompleto,
      dni: this.estudiante.dni,
      institucion: this.institucionNombre,
      profesional: this.profesionalNombre,
      estado: this.estado,
      pasoActual: this.pasoActual,
      puntajeTotal: this.puntajeTotal,
      puntajeMaximo: this.puntajeMaximo,
      nivelRiesgo: this.nivelRiesgo,
      nivelEtiqueta: this.nivelRiesgo ? NIVEL_ETIQUETA[this.nivelRiesgo] : null,
      fechaRegistro: this.fechaCreacion,
      fechaActualizacion: this.fechaActualizacion,
      fechaFinalizacion: this.fechaFinalizacion,
    };
  }

  toDetalle(integrantes: IntegranteModel[], respuestas: RespuestaModel[], evaluacion: EvaluacionResponse | null): FichaDetalleResponse {
    const ordenadas = [...respuestas].sort((a, b) => a.dimensionOrden - b.dimensionOrden || a.preguntaOrden - b.preguntaOrden);
    return {
      id: this.id,
      estudiante: this.estudiante.toResponse(),
      institucionId: this.institucionId,
      institucion: this.institucionNombre,
      profesional: this.profesionalNombre,
      estado: this.estado,
      pasoActual: this.pasoActual,
      integrantes: integrantes.map((integrante) => integrante.toResponse()),
      respuestas: Object.fromEntries(respuestas.map((respuesta) => [String(respuesta.preguntaId), respuesta.alternativaId])),
      detalleRespuestas: ordenadas.map((respuesta) => respuesta.toResponse()),
      evaluacion,
      fechaRegistro: this.fechaCreacion,
      fechaActualizacion: this.fechaActualizacion,
      fechaFinalizacion: this.fechaFinalizacion,
    };
  }
}
