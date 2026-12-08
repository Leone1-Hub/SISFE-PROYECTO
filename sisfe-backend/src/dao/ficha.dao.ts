import MysqlClient, { Conexion } from '../databases/mysql';
import { FiltroFichas } from '../interfaces/ficha.interface';
import { ESTADO_FICHA, NIVEL_RIESGO } from '../model/core/enum.model';
import { EstudianteModel, FichaModel } from '../model/ficha/ficha.model';
import { IntegranteModel } from '../model/ficha/integrante.model';
import { RespuestaModel } from '../model/ficha/respuesta.model';
import { BaseDAO } from './base.dao';

export interface FichaRegistro {
  estudiante: EstudianteModel;
  institucionId: number | null;
  profesionalId: number;
  estado: ESTADO_FICHA;
  pasoActual: number;
  puntajeTotal: number | null;
  puntajeMaximo: number | null;
  nivelRiesgo: NIVEL_RIESGO | null;
  finalizada: boolean;
}

const SELECT_BASE = `
  SELECT f.*, i.nombre AS institucion_nombre, CONCAT(u.nombres, ' ', u.apellidos) AS profesional_nombre
  FROM fichas f
  LEFT JOIN instituciones i ON i.id = f.institucion_id
  INNER JOIN usuarios u ON u.id = f.profesional_id`;

const COLUMNAS = `
  estudiante_nombres = ?, estudiante_apellidos = ?, estudiante_dni = ?, estudiante_fecha_nacimiento = ?,
  estudiante_sexo = ?, estudiante_nivel_educativo = ?, estudiante_direccion = ?, estudiante_telefono = ?,
  institucion_id = ?, profesional_id = ?, estado = ?, paso_actual = ?, puntaje_total = ?, puntaje_maximo = ?, nivel_riesgo = ?,
  fecha_finalizacion = IF(?, NOW(), NULL), fecha_actualizacion = NOW()`;

const valores = (datos: FichaRegistro): unknown[] => [
  datos.estudiante.nombres,
  datos.estudiante.apellidos,
  datos.estudiante.dni,
  datos.estudiante.fechaNacimiento,
  datos.estudiante.sexo,
  datos.estudiante.nivelEducativo,
  datos.estudiante.direccion,
  datos.estudiante.telefono,
  datos.institucionId,
  datos.profesionalId,
  datos.estado,
  datos.pasoActual,
  datos.puntajeTotal,
  datos.puntajeMaximo,
  datos.nivelRiesgo,
  datos.finalizada,
];

export namespace FichaDAO {
  export async function buscar(filtro: FiltroFichas): Promise<FichaModel[]> {
    const condiciones: string[] = [];
    const parametros: unknown[] = [];
    if (filtro.profesionalId) {
      condiciones.push('f.profesional_id = ?');
      parametros.push(filtro.profesionalId);
    }
    if (filtro.estado) {
      condiciones.push('f.estado = ?');
      parametros.push(filtro.estado);
    }
    if (filtro.nivel) {
      condiciones.push('f.nivel_riesgo = ?');
      parametros.push(filtro.nivel);
    }
    if (filtro.texto) {
      condiciones.push(
        "LOWER(CONCAT_WS(' ', COALESCE(f.estudiante_nombres, ''), COALESCE(f.estudiante_apellidos, ''), COALESCE(f.estudiante_dni, ''))) LIKE ?",
      );
      parametros.push(filtro.texto);
    }
    const donde = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const filas = await MysqlClient.query(`${SELECT_BASE} ${donde} ORDER BY f.fecha_actualizacion DESC, f.id DESC`, parametros);
    return filas.map((fila) => new FichaModel(fila));
  }

  export async function obtener(id: number, conexion?: Conexion): Promise<FichaModel | null> {
    const fila = await MysqlClient.primero(`${SELECT_BASE} WHERE f.id = ?`, [id], conexion);
    return fila ? new FichaModel(fila) : null;
  }

  export async function integrantes(fichaId: number, conexion?: Conexion): Promise<IntegranteModel[]> {
    const filas = await MysqlClient.query('SELECT * FROM integrantes_familiares WHERE ficha_id = ? ORDER BY id', [fichaId], conexion);
    return filas.map((fila) => new IntegranteModel(fila));
  }

  export async function respuestas(fichaId: number, conexion?: Conexion): Promise<RespuestaModel[]> {
    const filas = await MysqlClient.query('SELECT * FROM respuestas WHERE ficha_id = ? ORDER BY dimension_orden, pregunta_orden', [fichaId], conexion);
    return filas.map((fila) => new RespuestaModel(fila));
  }

  export async function registrar(datos: FichaRegistro, conexion: Conexion): Promise<number> {
    const resultado = await MysqlClient.ejecutar(`INSERT INTO fichas SET ${COLUMNAS}`, valores(datos), conexion);
    return resultado.insertId;
  }

  export async function actualizar(id: number, datos: FichaRegistro, conexion: Conexion): Promise<void> {
    await MysqlClient.ejecutar(`UPDATE fichas SET ${COLUMNAS} WHERE id = ?`, [...valores(datos), id], conexion);
  }

  export async function reemplazarIntegrantes(fichaId: number, lista: IntegranteModel[], conexion: Conexion): Promise<void> {
    await MysqlClient.ejecutar('DELETE FROM integrantes_familiares WHERE ficha_id = ?', [fichaId], conexion);
    await BaseDAO.insertarVarios(
      'integrantes_familiares',
      ['ficha_id', 'nombre', 'parentesco', 'edad', 'ocupacion', 'ingresos'],
      lista.map((i) => [fichaId, i.nombre, i.parentesco, i.edad, i.ocupacion, i.ingresos]),
      conexion,
    );
  }

  export async function reemplazarRespuestas(fichaId: number, lista: RespuestaModel[], conexion: Conexion): Promise<void> {
    await MysqlClient.ejecutar('DELETE FROM respuestas WHERE ficha_id = ?', [fichaId], conexion);
    await BaseDAO.insertarVarios(
      'respuestas',
      [
        'ficha_id',
        'pregunta_id',
        'alternativa_id',
        'dimension_nombre',
        'dimension_orden',
        'pregunta_enunciado',
        'pregunta_orden',
        'alternativa_texto',
        'puntaje',
        'puntaje_maximo',
      ],
      lista.map((r) => [
        fichaId,
        r.preguntaId,
        r.alternativaId,
        r.dimensionNombre,
        r.dimensionOrden,
        r.preguntaEnunciado,
        r.preguntaOrden,
        r.alternativaTexto,
        r.puntaje,
        r.puntajeMaximo,
      ]),
      conexion,
    );
  }

  export async function existePorInstitucion(institucionId: number): Promise<boolean> {
    return BaseDAO.existe('fichas', 'institucion_id', institucionId);
  }

  export async function existePorProfesional(profesionalId: number): Promise<boolean> {
    return BaseDAO.existe('fichas', 'profesional_id', profesionalId);
  }

  export async function eliminar(id: number): Promise<void> {
    await BaseDAO.eliminar('fichas', id);
  }
}
