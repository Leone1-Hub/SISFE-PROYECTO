import MysqlClient, { Conexion } from './mysql';
import { BaseDAO } from '../dao/base.dao';
import { DimensionDAO } from '../dao/dimension.dao';
import { InstitucionDAO } from '../dao/institucion.dao';
import { PreguntaDAO } from '../dao/pregunta.dao';
import { UsuarioDAO } from '../dao/usuario.dao';
import { InstitucionRequest } from '../interfaces/institucion.interface';
import { NIVEL_RIESGO, ROL } from '../model/core/enum.model';
import { AuthService } from '../services/auth.service';
import { Logger } from '../utils/logger.util';

type PreguntaSemilla = [string, string[]];

const FRECUENCIA = ['Siempre', 'Casi siempre', 'Algunas veces', 'Casi nunca'];

const frecuencia = (enunciado: string): PreguntaSemilla => [enunciado, FRECUENCIA];

const RANGOS: [NIVEL_RIESGO, number, number, string][] = [
  [NIVEL_RIESGO.Bajo, 0, 25, 'Monitoreo preventivo y fortalecimiento de factores protectores.'],
  [NIVEL_RIESGO.Moderado, 26, 50, 'Consejería y apoyo socioemocional con plan de mejora activa.'],
  [NIVEL_RIESGO.Severo, 51, 75, 'Derivación a servicios especializados con seguimiento intensivo.'],
  [NIVEL_RIESGO.Critico, 76, 100, 'Activar de inmediato el protocolo de atención de emergencia.'],
];

const INSTITUCIONES: InstitucionRequest[] = [
  { codigoModular: 'DTAAA', nombre: 'Universidad Nacional de Cajamarca', direccion: 'Av. Atahualpa 1050, Cajamarca', telefono: '976223944', contacto: 'Rosa Díaz', correo: 'contacto@unc.edu.pe' },
  { codigoModular: 'DTAPO', nombre: 'Universidad Nacional de Trujillo', direccion: 'Av. Juan Pablo II s/n, Trujillo', telefono: '944223944', contacto: 'Luis Vera', correo: 'contacto@unitru.edu.pe' },
  { codigoModular: '0328245', nombre: 'I.E. José Carlos Mariátegui', direccion: 'Jr. Ayacucho 455, Lima', telefono: '014275512', contacto: 'Carmen Salazar', correo: 'direccion@iejcm.edu.pe' },
];

const BANCO: [string, string, PreguntaSemilla[]][] = [
  ['Socioeconómicos', 'Evaluación de ingresos, empleo y condiciones de vivienda del hogar.', [
    ['Ingresos familiares mensuales totales', ['Más de 3 sueldos mínimos', 'Entre 2 y 3 sueldos mínimos', 'Entre 1 y 2 sueldos mínimos', 'Menos de 1 sueldo mínimo']],
    ['Estabilidad laboral del principal sostén del hogar', ['Trabajo formal estable', 'Trabajo formal temporal', 'Trabajo informal', 'Sin trabajo']],
    ['Tipo de vivienda', ['Vivienda propia', 'Vivienda alquilada', 'Vivienda cedida o compartida', 'Vivienda precaria']],
  ]],
  ['Estructura y dinámica familiar', 'Funcionalidad, comunicación y relaciones dentro del hogar.', [
    frecuencia('Estoy satisfecho con la ayuda que recibo de mi familia cuando algo me preocupa'),
    frecuencia('Mi familia acepta mis deseos de promover cambios en mi estilo de vida'),
    frecuencia('Estoy satisfecho con el tiempo que mi familia comparte conmigo'),
  ]],
  ['Educativos', 'Desempeño, asistencia y acompañamiento escolar del estudiante.', [
    frecuencia('Asisto regularmente a clases'),
    frecuencia('Cuento con un espacio y materiales adecuados para estudiar en casa'),
    frecuencia('Algún familiar acompaña y supervisa mis tareas escolares'),
  ]],
  ['Psicosociales', 'Estado emocional, convivencia y conductas de riesgo.', [
    frecuencia('Me siento comprendido(a) por las personas importantes en mi vida'),
    frecuencia('Participo en actividades de mi institución educativa'),
    frecuencia('Me siento seguro(a) en mi entorno escolar y en mi barrio'),
  ]],
  ['Acceso a servicios', 'Salud, programas sociales y servicios básicos disponibles.', [
    ['Acceso a servicios de salud', ['Seguro privado o EsSalud', 'SIS', 'Atención particular ocasional', 'Sin acceso']],
    ['Servicios básicos en la vivienda', ['Agua, desagüe, luz e internet', 'Agua, desagüe y luz', 'Solo algunos servicios', 'Sin servicios básicos']],
  ]],
  ['Factores protectores', 'Redes de apoyo, proyecto de vida y recursos personales.', [
    ['Redes de apoyo social y comunitario', ['Cuenta con varias redes de apoyo', 'Cuenta con una red de apoyo', 'Apoyo ocasional', 'Sin redes de apoyo']],
    frecuencia('Tengo metas claras sobre mis estudios y mi futuro'),
  ]],
];

async function sembrarRangos(conexion: Conexion): Promise<void> {
  await BaseDAO.insertarVarios('rangos_riesgo', ['nivel', 'porcentaje_desde', 'porcentaje_hasta', 'accion'], RANGOS, conexion);
  Logger.info('Rangos de riesgo registrados');
}

async function sembrarInstituciones(conexion: Conexion): Promise<void> {
  for (const institucion of INSTITUCIONES) {
    await InstitucionDAO.registrar(institucion, conexion);
  }
  Logger.info('Instituciones registradas');
}

async function sembrarUsuarios(conexion: Conexion): Promise<void> {
  const institucionId = await MysqlClient.escalar('SELECT id FROM instituciones ORDER BY nombre LIMIT 1', [], conexion);
  const base = { fechaNacimiento: '1990-05-14', telefono: '987654321', colegiatura: null };
  const usuarios = [
    { nombres: 'Martín', apellidos: 'del Carmen', dni: '12323567', correo: 'admin@sisfe.pe', clave: 'admin123', rol: ROL.Administrador, especialidad: null, institucionId: null },
    { nombres: 'Francisca', apellidos: 'Paredes Luna', dni: '42323112', correo: 'profesional@sisfe.pe', clave: 'prof1234', rol: ROL.Profesional, especialidad: 'Trabajadora social', institucionId },
    { nombres: 'Marta', apellidos: 'Gutiérrez Soto', dni: '76321321', correo: 'marta@sisfe.pe', clave: 'prof1234', rol: ROL.Profesional, especialidad: 'Psicóloga', institucionId },
  ];
  for (const { clave, ...usuario } of usuarios) {
    await UsuarioDAO.registrar({ ...base, ...usuario }, await AuthService.cifrarClave(clave), conexion);
  }
  Logger.info('Usuarios iniciales registrados');
}

async function sembrarBanco(conexion: Conexion): Promise<void> {
  for (const [indice, [nombre, descripcion, preguntas]] of BANCO.entries()) {
    const dimensionId = await DimensionDAO.registrar({ nombre, descripcion }, indice + 1, conexion);
    for (const [orden, [enunciado, textos]] of preguntas.entries()) {
      const preguntaId = await PreguntaDAO.registrar(dimensionId, enunciado, orden + 1, conexion);
      await PreguntaDAO.reemplazarAlternativas(preguntaId, textos.map((texto, puntaje) => ({ texto, puntaje })), conexion);
    }
  }
  Logger.info('Banco de preguntas registrado');
}

const TAREAS: [string, (conexion: Conexion) => Promise<void>][] = [
  ['rangos_riesgo', sembrarRangos],
  ['instituciones', sembrarInstituciones],
  ['usuarios', sembrarUsuarios],
  ['dimensiones', sembrarBanco],
];

export async function sembrarDatos(): Promise<void> {
  for (const [tabla, tarea] of TAREAS) {
    if ((await BaseDAO.contar(tabla)) === 0) {
      await MysqlClient.transaccion(tarea);
    }
  }
}
