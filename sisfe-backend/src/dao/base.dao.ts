import MysqlClient, { Conexion } from '../databases/mysql';

export namespace BaseDAO {
  export async function existe(tabla: string, campo: string, valor: unknown, excluirId: number | null = null): Promise<boolean> {
    const condicionId = excluirId ? ' AND id <> ?' : '';
    const parametros = excluirId ? [valor, excluirId] : [valor];
    const total = await MysqlClient.escalar(`SELECT COUNT(*) FROM ${tabla} WHERE ${campo} = ?${condicionId}`, parametros);
    return total > 0;
  }

  export async function contar(tabla: string): Promise<number> {
    return MysqlClient.escalar(`SELECT COUNT(*) FROM ${tabla}`);
  }

  export async function eliminar(tabla: string, id: number, conexion?: Conexion): Promise<void> {
    await MysqlClient.ejecutar(`DELETE FROM ${tabla} WHERE id = ?`, [id], conexion);
  }

  export async function insertarVarios(tabla: string, columnas: string[], filas: unknown[][], conexion?: Conexion): Promise<void> {
    if (!filas.length) {
      return;
    }
    await MysqlClient.ejecutar(`INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES ?`, [filas], conexion);
  }
}
