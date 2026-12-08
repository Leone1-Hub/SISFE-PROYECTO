import mysql, { Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { Fila } from '../interfaces/core.interface';
import { Config } from '../utils/config.util';
import { Logger } from '../utils/logger.util';

export type Conexion = Pool | PoolConnection;
export type Parametros = unknown[];

let pool: Pool | null = null;

function conexion(transaccion?: Conexion): Conexion {
  if (transaccion) {
    return transaccion;
  }
  if (!pool) {
    throw new Error('La base de datos no fue inicializada');
  }
  return pool;
}

const MysqlClient = {
  async inicializar(): Promise<void> {
    const { database, ...acceso } = Config.baseDatos;
    const servidor = await mysql.createConnection(acceso);
    await servidor.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await servidor.end();
    pool = mysql.createPool({
      ...acceso,
      database,
      connectionLimit: 10,
      dateStrings: true,
      decimalNumbers: true,
      timezone: 'local',
      charset: 'utf8mb4',
    });
    Logger.info(`Conectado a MySQL ${acceso.host}:${acceso.port}/${database}`);
  },

  async query<T = Fila>(sql: string, parametros: Parametros = [], transaccion?: Conexion): Promise<T[]> {
    const [filas] = await conexion(transaccion).query(sql, parametros);
    return filas as T[];
  },

  async primero<T = Fila>(sql: string, parametros: Parametros = [], transaccion?: Conexion): Promise<T | null> {
    const filas = await MysqlClient.query<T>(sql, parametros, transaccion);
    return filas[0] ?? null;
  },

  async escalar(sql: string, parametros: Parametros = [], transaccion?: Conexion): Promise<number> {
    const fila = await MysqlClient.primero<Fila>(sql, parametros, transaccion);
    return fila ? Number(Object.values(fila)[0] ?? 0) : 0;
  },

  async ejecutar(sql: string, parametros: Parametros = [], transaccion?: Conexion): Promise<ResultSetHeader> {
    const [resultado] = await conexion(transaccion).query(sql, parametros);
    return resultado as ResultSetHeader;
  },

  async transaccion<T>(operacion: (conexion: PoolConnection) => Promise<T>): Promise<T> {
    const cliente = await (conexion() as Pool).getConnection();
    try {
      await cliente.beginTransaction();
      const resultado = await operacion(cliente);
      await cliente.commit();
      return resultado;
    } catch (error) {
      await cliente.rollback();
      throw error;
    } finally {
      cliente.release();
    }
  },

  async cerrar(): Promise<void> {
    await pool?.end();
    pool = null;
  },
};

export default MysqlClient;
