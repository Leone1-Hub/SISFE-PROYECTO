import MysqlClient from '../databases/mysql';
import { DimensionDAO } from '../dao/dimension.dao';
import { PreguntaDAO } from '../dao/pregunta.dao';
import { AlternativaRequest, PreguntaRequest, PreguntaResponse } from '../interfaces/banco.interface';
import { HelperConvert } from '../utils/helper-convert.util';
import { requerido } from '../utils/errors';

export namespace PreguntaService {
  export async function obtener(id: number): Promise<PreguntaResponse> {
    return requerido(await PreguntaDAO.obtener(id), 'La pregunta', id).toResponse();
  }

  export async function crear(request: PreguntaRequest): Promise<PreguntaResponse> {
    const dimensionId = Number(request.dimensionId);
    requerido(await DimensionDAO.obtener(dimensionId), 'La dimensión', dimensionId);
    const id = await MysqlClient.transaccion(async (conexion) => {
      const orden = (await PreguntaDAO.ultimoOrden(dimensionId, conexion)) + 1;
      const preguntaId = await PreguntaDAO.registrar(dimensionId, HelperConvert.texto(request.enunciado), orden, conexion);
      await PreguntaDAO.reemplazarAlternativas(preguntaId, alternativas(request), conexion);
      return preguntaId;
    });
    return obtener(id);
  }

  export async function actualizar(id: number, request: PreguntaRequest): Promise<PreguntaResponse> {
    const actual = requerido(await PreguntaDAO.obtener(id), 'La pregunta', id);
    const dimensionId = Number(request.dimensionId);
    requerido(await DimensionDAO.obtener(dimensionId), 'La dimensión', dimensionId);
    await MysqlClient.transaccion(async (conexion) => {
      const orden = actual.dimensionId === dimensionId ? actual.orden : (await PreguntaDAO.ultimoOrden(dimensionId, conexion)) + 1;
      await PreguntaDAO.actualizar(id, dimensionId, HelperConvert.texto(request.enunciado), orden, conexion);
      await PreguntaDAO.reemplazarAlternativas(id, alternativas(request), conexion);
    });
    return obtener(id);
  }

  export async function eliminar(id: number): Promise<void> {
    requerido(await PreguntaDAO.obtener(id), 'La pregunta', id);
    await PreguntaDAO.eliminar(id);
  }

  function alternativas(request: PreguntaRequest): AlternativaRequest[] {
    return request.alternativas.map((alternativa) => ({
      texto: HelperConvert.texto(alternativa.texto),
      puntaje: Number(alternativa.puntaje),
    }));
  }
}
