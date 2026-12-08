import MysqlClient from '../databases/mysql';
import { RangoRiesgoModel } from '../model/rango-riesgo.model';

export namespace RangoRiesgoDAO {
  export async function listar(): Promise<RangoRiesgoModel[]> {
    const filas = await MysqlClient.query('SELECT * FROM rangos_riesgo ORDER BY porcentaje_desde');
    return filas.map((fila) => new RangoRiesgoModel(fila));
  }
}
