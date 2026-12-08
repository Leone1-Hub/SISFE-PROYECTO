import MysqlClient from '../databases/mysql';
import { DimensionDAO } from '../dao/dimension.dao';
import { DimensionRequest, DimensionResponse } from '../interfaces/banco.interface';
import { HelperConvert } from '../utils/helper-convert.util';
import { requerido } from '../utils/errors';

export namespace DimensionService {
  export async function listar(): Promise<DimensionResponse[]> {
    const dimensiones = await DimensionDAO.listar();
    return dimensiones.map((dimension, indice) => dimension.toResponse(indice));
  }

  export async function obtener(id: number): Promise<DimensionResponse> {
    const dimensiones = await DimensionDAO.listar();
    const indice = dimensiones.findIndex((dimension) => dimension.id === id);
    return requerido(indice >= 0 ? dimensiones[indice] : null, 'La dimensión', id).toResponse(indice);
  }

  export async function crear(request: DimensionRequest): Promise<DimensionResponse> {
    const id = await MysqlClient.transaccion(async (conexion) =>
      DimensionDAO.registrar(normalizar(request), (await DimensionDAO.ultimoOrden(conexion)) + 1, conexion),
    );
    return obtener(id);
  }

  export async function actualizar(id: number, request: DimensionRequest): Promise<DimensionResponse> {
    requerido(await DimensionDAO.obtener(id), 'La dimensión', id);
    await DimensionDAO.actualizar(id, normalizar(request));
    return obtener(id);
  }

  export async function eliminar(id: number): Promise<void> {
    requerido(await DimensionDAO.obtener(id), 'La dimensión', id);
    await MysqlClient.transaccion(async (conexion) => {
      await DimensionDAO.eliminar(id, conexion);
      await DimensionDAO.reordenar(conexion);
    });
  }

  function normalizar(request: DimensionRequest): DimensionRequest {
    return { nombre: HelperConvert.texto(request.nombre), descripcion: HelperConvert.texto(request.descripcion) };
  }
}
