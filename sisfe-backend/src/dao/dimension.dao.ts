import MysqlClient, { Conexion } from '../databases/mysql';
import { DimensionRequest } from '../interfaces/banco.interface';
import { AlternativaModel, DimensionModel, PreguntaModel } from '../model/banco.model';
import { BaseDAO } from './base.dao';

async function ensamblar(dimensiones: DimensionModel[]): Promise<DimensionModel[]> {
  if (!dimensiones.length) {
    return dimensiones;
  }
  const ids = dimensiones.map((dimension) => dimension.id);
  const preguntas = (await MysqlClient.query('SELECT * FROM preguntas WHERE dimension_id IN (?) ORDER BY orden, id', [ids])).map(
    (fila) => new PreguntaModel(fila),
  );
  if (preguntas.length) {
    const alternativas = (
      await MysqlClient.query('SELECT * FROM alternativas WHERE pregunta_id IN (?) ORDER BY orden, id', [preguntas.map((p) => p.id)])
    ).map((fila) => new AlternativaModel(fila));
    preguntas.forEach((pregunta) => (pregunta.alternativas = alternativas.filter((a) => a.preguntaId === pregunta.id)));
  }
  dimensiones.forEach((dimension) => (dimension.preguntas = preguntas.filter((p) => p.dimensionId === dimension.id)));
  return dimensiones;
}

export namespace DimensionDAO {
  export async function listar(): Promise<DimensionModel[]> {
    const filas = await MysqlClient.query('SELECT * FROM dimensiones ORDER BY orden, id');
    return ensamblar(filas.map((fila) => new DimensionModel(fila)));
  }

  export async function obtener(id: number): Promise<DimensionModel | null> {
    const fila = await MysqlClient.primero('SELECT * FROM dimensiones WHERE id = ?', [id]);
    return fila ? (await ensamblar([new DimensionModel(fila)]))[0] : null;
  }

  export async function ultimoOrden(conexion?: Conexion): Promise<number> {
    return MysqlClient.escalar('SELECT COALESCE(MAX(orden), 0) FROM dimensiones', [], conexion);
  }

  export async function registrar(datos: DimensionRequest, orden: number, conexion?: Conexion): Promise<number> {
    const resultado = await MysqlClient.ejecutar(
      'INSERT INTO dimensiones (nombre, descripcion, orden) VALUES (?, ?, ?)',
      [datos.nombre, datos.descripcion, orden],
      conexion,
    );
    return resultado.insertId;
  }

  export async function actualizar(id: number, datos: DimensionRequest): Promise<void> {
    await MysqlClient.ejecutar('UPDATE dimensiones SET nombre = ?, descripcion = ?, fecha_actualizacion = NOW() WHERE id = ?', [
      datos.nombre,
      datos.descripcion,
      id,
    ]);
  }

  export async function eliminar(id: number, conexion?: Conexion): Promise<void> {
    await BaseDAO.eliminar('dimensiones', id, conexion);
  }

  export async function reordenar(conexion?: Conexion): Promise<void> {
    await MysqlClient.ejecutar('SET @posicion := 0', [], conexion);
    await MysqlClient.ejecutar('UPDATE dimensiones SET orden = (@posicion := @posicion + 1) ORDER BY orden, id', [], conexion);
  }

  export async function contar(): Promise<number> {
    return BaseDAO.contar('dimensiones');
  }
}
