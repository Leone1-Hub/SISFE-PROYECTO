import { DimensionDAO } from '../dao/dimension.dao';
import { RangoRiesgoDAO } from '../dao/rango-riesgo.dao';
import { EvaluacionResponse, MapaRespuestas, RangoRiesgoResponse, ResultadoDimensionResponse } from '../interfaces/evaluacion.interface';
import { DimensionModel } from '../model/banco.model';
import { NIVEL_ETIQUETA } from '../model/core/enum.model';
import { FichaModel } from '../model/ficha/ficha.model';
import { RespuestaModel } from '../model/ficha/respuesta.model';
import { RangoRiesgoModel } from '../model/rango-riesgo.model';
import { HelperConvert } from '../utils/helper-convert.util';

export namespace EvaluacionService {
  export async function listarRangos(): Promise<RangoRiesgoResponse[]> {
    return (await RangoRiesgoDAO.listar()).map((rango) => rango.toResponse());
  }

  export async function calcular(respuestas: MapaRespuestas = {}, dimensiones?: DimensionModel[]): Promise<EvaluacionResponse> {
    const banco = dimensiones ?? (await DimensionDAO.listar());
    const resultados = banco.map((dimension, indice) => ({
      letra: HelperConvert.letra(indice),
      dimension: dimension.nombre,
      obtenido: dimension.preguntas.reduce((total, pregunta) => total + (pregunta.alternativa(respuestas[pregunta.id])?.puntaje ?? 0), 0),
      maximo: dimension.puntajeMaximo,
    }));
    return construir(resultados);
  }

  export async function evaluacionRegistrada(ficha: FichaModel, respuestas: RespuestaModel[]): Promise<EvaluacionResponse | null> {
    if (!ficha.completa) {
      return null;
    }
    const grupos = new Map<number, RespuestaModel[]>();
    respuestas.forEach((respuesta) => grupos.set(respuesta.dimensionOrden, [...(grupos.get(respuesta.dimensionOrden) ?? []), respuesta]));
    const resultados = [...grupos.entries()]
      .sort(([a], [b]) => a - b)
      .map(([orden, lista]) => ({
        letra: HelperConvert.letra(orden),
        dimension: lista[0].dimensionNombre,
        obtenido: lista.reduce((total, respuesta) => total + respuesta.puntaje, 0),
        maximo: lista.reduce((total, respuesta) => total + respuesta.puntajeMaximo, 0),
      }));
    return construir(resultados);
  }

  export function construirRespuestas(respuestas: MapaRespuestas = {}, dimensiones: DimensionModel[]): RespuestaModel[] {
    return dimensiones.flatMap((dimension, indice) =>
      dimension.preguntas.flatMap((pregunta) => {
        const alternativa = pregunta.alternativa(respuestas[pregunta.id]);
        return alternativa ? [RespuestaModel.snapshot(dimension, indice, pregunta, alternativa)] : [];
      }),
    );
  }

  export function totalPreguntas(dimensiones: DimensionModel[]): number {
    return dimensiones.reduce((total, dimension) => total + dimension.preguntas.length, 0);
  }

  async function construir(resultados: ResultadoDimensionResponse[]): Promise<EvaluacionResponse> {
    const puntajeTotal = resultados.reduce((total, r) => total + r.obtenido, 0);
    const puntajeMaximo = resultados.reduce((total, r) => total + r.maximo, 0);
    const porcentaje = HelperConvert.porcentaje(puntajeTotal, puntajeMaximo);
    const rango = clasificar(porcentaje, await RangoRiesgoDAO.listar());
    return {
      resultados,
      puntajeTotal,
      puntajeMaximo,
      porcentaje,
      nivel: rango.nivel,
      etiqueta: NIVEL_ETIQUETA[rango.nivel],
      accion: rango.accion,
    };
  }

  function clasificar(porcentaje: number, rangos: RangoRiesgoModel[]): RangoRiesgoModel {
    return rangos.find((rango) => rango.incluye(porcentaje)) ?? rangos[rangos.length - 1];
  }
}
