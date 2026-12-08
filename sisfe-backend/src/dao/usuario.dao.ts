import MysqlClient, { Conexion } from '../databases/mysql';
import { ROL } from '../model/core/enum.model';
import { UsuarioModel } from '../model/usuario.model';
import { BaseDAO } from './base.dao';

export interface UsuarioRegistro {
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  rol: ROL;
  fechaNacimiento: string;
  telefono: string;
  especialidad: string | null;
  colegiatura: string | null;
  institucionId: number | null;
}

const SELECT_BASE = `
  SELECT u.*, i.nombre AS institucion_nombre
  FROM usuarios u
  LEFT JOIN instituciones i ON i.id = u.institucion_id`;

const valores = (datos: UsuarioRegistro): unknown[] => [
  datos.nombres,
  datos.apellidos,
  datos.dni,
  datos.correo,
  datos.rol,
  datos.fechaNacimiento,
  datos.telefono,
  datos.especialidad,
  datos.colegiatura,
  datos.institucionId,
];

export namespace UsuarioDAO {
  export async function listar(): Promise<UsuarioModel[]> {
    const filas = await MysqlClient.query(`${SELECT_BASE} ORDER BY u.apellidos, u.nombres`);
    return filas.map((fila) => new UsuarioModel(fila));
  }

  export async function obtener(id: number): Promise<UsuarioModel | null> {
    const fila = await MysqlClient.primero(`${SELECT_BASE} WHERE u.id = ?`, [id]);
    return fila ? new UsuarioModel(fila) : null;
  }

  export async function obtenerPorCorreo(correo: string): Promise<UsuarioModel | null> {
    const fila = await MysqlClient.primero(`${SELECT_BASE} WHERE LOWER(u.correo) = LOWER(?)`, [correo]);
    return fila ? new UsuarioModel(fila) : null;
  }

  export async function existeDni(dni: string, excluirId: number | null): Promise<boolean> {
    return BaseDAO.existe('usuarios', 'dni', dni, excluirId);
  }

  export async function existeCorreo(correo: string, excluirId: number | null): Promise<boolean> {
    return BaseDAO.existe('usuarios', 'LOWER(correo)', correo.toLowerCase(), excluirId);
  }

  export async function existePorInstitucion(institucionId: number): Promise<boolean> {
    return BaseDAO.existe('usuarios', 'institucion_id', institucionId);
  }

  export async function contarPorRol(rol: ROL): Promise<number> {
    return MysqlClient.escalar('SELECT COUNT(*) FROM usuarios WHERE rol = ?', [rol]);
  }

  export async function registrar(datos: UsuarioRegistro, claveCifrada: string, conexion?: Conexion): Promise<number> {
    const resultado = await MysqlClient.ejecutar(
      `INSERT INTO usuarios (nombres, apellidos, dni, correo, rol, fecha_nacimiento, telefono, especialidad, colegiatura, institucion_id, clave)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...valores(datos), claveCifrada],
      conexion,
    );
    return resultado.insertId;
  }

  export async function actualizar(id: number, datos: UsuarioRegistro): Promise<void> {
    await MysqlClient.ejecutar(
      `UPDATE usuarios
       SET nombres = ?, apellidos = ?, dni = ?, correo = ?, rol = ?, fecha_nacimiento = ?, telefono = ?,
           especialidad = ?, colegiatura = ?, institucion_id = ?, fecha_actualizacion = NOW()
       WHERE id = ?`,
      [...valores(datos), id],
    );
  }

  export async function actualizarClave(id: number, claveCifrada: string): Promise<void> {
    await MysqlClient.ejecutar('UPDATE usuarios SET clave = ?, fecha_actualizacion = NOW() WHERE id = ?', [claveCifrada, id]);
  }

  export async function cambiarEstado(id: number, activo: boolean): Promise<void> {
    await MysqlClient.ejecutar('UPDATE usuarios SET activo = ?, fecha_actualizacion = NOW() WHERE id = ?', [activo, id]);
  }

  export async function eliminar(id: number): Promise<void> {
    await BaseDAO.eliminar('usuarios', id);
  }
}
