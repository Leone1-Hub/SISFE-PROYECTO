import MysqlClient, { Conexion } from '../databases/mysql';
import { InstitucionRequest } from '../interfaces/institucion.interface';
import { InstitucionModel } from '../model/institucion.model';
import { BaseDAO } from './base.dao';

const valores = (datos: InstitucionRequest): unknown[] => [
  datos.codigoModular,
  datos.nombre,
  datos.direccion,
  datos.telefono,
  datos.contacto,
  datos.correo,
];

export namespace InstitucionDAO {
  export async function listar(): Promise<InstitucionModel[]> {
    const filas = await MysqlClient.query('SELECT * FROM instituciones ORDER BY nombre');
    return filas.map((fila) => new InstitucionModel(fila));
  }

  export async function obtener(id: number): Promise<InstitucionModel | null> {
    const fila = await MysqlClient.primero('SELECT * FROM instituciones WHERE id = ?', [id]);
    return fila ? new InstitucionModel(fila) : null;
  }

  export async function existeCodigo(codigo: string, excluirId: number | null): Promise<boolean> {
    return BaseDAO.existe('instituciones', 'UPPER(codigo_modular)', codigo.toUpperCase(), excluirId);
  }

  export async function registrar(datos: InstitucionRequest, conexion?: Conexion): Promise<number> {
    const resultado = await MysqlClient.ejecutar(
      'INSERT INTO instituciones (codigo_modular, nombre, direccion, telefono, contacto, correo) VALUES (?, ?, ?, ?, ?, ?)',
      valores(datos),
      conexion,
    );
    return resultado.insertId;
  }

  export async function actualizar(id: number, datos: InstitucionRequest): Promise<void> {
    await MysqlClient.ejecutar(
      `UPDATE instituciones
       SET codigo_modular = ?, nombre = ?, direccion = ?, telefono = ?, contacto = ?, correo = ?, fecha_actualizacion = NOW()
       WHERE id = ?`,
      [...valores(datos), id],
    );
  }

  export async function eliminar(id: number): Promise<void> {
    await BaseDAO.eliminar('instituciones', id);
  }
}
