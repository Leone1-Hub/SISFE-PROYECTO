import MysqlClient, { Conexion } from '../databases/mysql';
import { AlternativaRequest } from '../interfaces/banco.interface';
import { AlternativaModel, PreguntaModel } from '../model/banco.model';
import { BaseDAO } from './base.dao';

export namespace PreguntaDAO {
  export async function obtener(id: number): Promise<PreguntaModel | null> {
    const fila = await MysqlClient.primero('SELECT * FROM preguntas WHERE id = ?', [id]);
    if (!fila) {
      return null;
    }
    const pregunta = new PreguntaModel(fila);
    const alternativas = await MysqlClient.query('SELECT * FROM alternativas WHERE pregunta_id = ? ORDER BY orden, id', [id]);
    pregunta.alternativas = alternativas.map((alternativa) => new AlternativaModel(alternativa));
    return pregunta;
  }

  export async function ultimoOrden(dimensionId: number, conexion?: Conexion): Promise<number> {
    return MysqlClient.escalar('SELECT COALESCE(MAX(orden), 0) FROM preguntas WHERE dimension_id = ?', [dimensionId], conexion);
  }

  export async function registrar(dimensionId: number, enunciado: string, orden: number, conexion?: Conexion): Promise<number> {
    const resultado = await MysqlClient.ejecutar(
      'INSERT INTO preguntas (dimension_id, enunciado, orden) VALUES (?, ?, ?)',
      [dimensionId, enunciado, orden],
      conexion,
    );
    return resultado.insertId;
  }

  export async function actualizar(id: number, dimensionId: number, enunciado: string, orden: number, conexion?: Conexion): Promise<void> {
    await MysqlClient.ejecutar(
      'UPDATE preguntas SET dimension_id = ?, enunciado = ?, orden = ?, fecha_actualizacion = NOW() WHERE id = ?',
      [dimensionId, enunciado, orden, id],
      conexion,
    );
  }

  export async function reemplazarAlternativas(preguntaId: number, alternativas: AlternativaRequest[], conexion?: Conexion): Promise<void> {
    await MysqlClient.ejecutar('DELETE FROM alternativas WHERE pregunta_id = ?', [preguntaId], conexion);
    await BaseDAO.insertarVarios(
      'alternativas',
      ['pregunta_id', 'texto', 'puntaje', 'orden'],
      alternativas.map((alternativa, indice) => [preguntaId, alternativa.texto, alternativa.puntaje, indice + 1]),
      conexion,
    );
  }

  export async function eliminar(id: number): Promise<void> {
    await BaseDAO.eliminar('preguntas', id);
  }

  export async function contar(): Promise<number> {
    return BaseDAO.contar('preguntas');
  }
}
