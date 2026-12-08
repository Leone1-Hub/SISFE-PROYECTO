import MysqlClient from './mysql';
import { Logger } from '../utils/logger.util';

const AUDITORIA = `
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`;

const OPCIONES = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

const TABLAS: string[] = [
  `CREATE TABLE IF NOT EXISTS instituciones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo_modular VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    telefono VARCHAR(9) NOT NULL,
    contacto VARCHAR(120) NOT NULL,
    correo VARCHAR(120) NOT NULL,
    ${AUDITORIA}
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    dni VARCHAR(8) NOT NULL UNIQUE,
    correo VARCHAR(120) NOT NULL UNIQUE,
    clave VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    telefono VARCHAR(9) NOT NULL,
    especialidad VARCHAR(100) NULL,
    colegiatura VARCHAR(20) NULL,
    institucion_id BIGINT NULL,
    activo TINYINT(1) NOT NULL DEFAULT 1,
    ${AUDITORIA},
    CONSTRAINT fk_usuarios_institucion FOREIGN KEY (institucion_id) REFERENCES instituciones (id)
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS dimensiones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion VARCHAR(300) NOT NULL,
    orden INT NOT NULL,
    ${AUDITORIA}
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS preguntas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    dimension_id BIGINT NOT NULL,
    enunciado VARCHAR(300) NOT NULL,
    orden INT NOT NULL,
    ${AUDITORIA},
    CONSTRAINT fk_preguntas_dimension FOREIGN KEY (dimension_id) REFERENCES dimensiones (id) ON DELETE CASCADE
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS alternativas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pregunta_id BIGINT NOT NULL,
    texto VARCHAR(200) NOT NULL,
    puntaje INT NOT NULL,
    orden INT NOT NULL,
    CONSTRAINT fk_alternativas_pregunta FOREIGN KEY (pregunta_id) REFERENCES preguntas (id) ON DELETE CASCADE
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS rangos_riesgo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nivel VARCHAR(20) NOT NULL UNIQUE,
    porcentaje_desde INT NOT NULL,
    porcentaje_hasta INT NOT NULL,
    accion VARCHAR(250) NOT NULL
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS fichas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    estudiante_nombres VARCHAR(80) NULL,
    estudiante_apellidos VARCHAR(80) NULL,
    estudiante_dni VARCHAR(8) NULL,
    estudiante_fecha_nacimiento DATE NULL,
    estudiante_sexo VARCHAR(30) NULL,
    estudiante_nivel_educativo VARCHAR(30) NULL,
    estudiante_direccion VARCHAR(200) NULL,
    estudiante_telefono VARCHAR(9) NULL,
    institucion_id BIGINT NULL,
    profesional_id BIGINT NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    paso_actual INT NOT NULL DEFAULT 0,
    puntaje_total INT NULL,
    puntaje_maximo INT NULL,
    nivel_riesgo VARCHAR(20) NULL,
    fecha_finalizacion DATETIME NULL,
    ${AUDITORIA},
    INDEX idx_fichas_profesional (profesional_id, fecha_actualizacion),
    CONSTRAINT fk_fichas_institucion FOREIGN KEY (institucion_id) REFERENCES instituciones (id),
    CONSTRAINT fk_fichas_profesional FOREIGN KEY (profesional_id) REFERENCES usuarios (id)
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS integrantes_familiares (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ficha_id BIGINT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    parentesco VARCHAR(40) NOT NULL,
    edad INT NULL,
    ocupacion VARCHAR(100) NULL,
    ingresos DECIMAL(10, 2) NULL,
    CONSTRAINT fk_integrantes_ficha FOREIGN KEY (ficha_id) REFERENCES fichas (id) ON DELETE CASCADE
  ) ${OPCIONES}`,

  `CREATE TABLE IF NOT EXISTS respuestas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ficha_id BIGINT NOT NULL,
    pregunta_id BIGINT NOT NULL,
    alternativa_id BIGINT NOT NULL,
    dimension_nombre VARCHAR(120) NOT NULL,
    dimension_orden INT NOT NULL,
    pregunta_enunciado VARCHAR(300) NOT NULL,
    pregunta_orden INT NOT NULL,
    alternativa_texto VARCHAR(200) NOT NULL,
    puntaje INT NOT NULL,
    puntaje_maximo INT NOT NULL,
    CONSTRAINT fk_respuestas_ficha FOREIGN KEY (ficha_id) REFERENCES fichas (id) ON DELETE CASCADE
  ) ${OPCIONES}`,
];

export async function crearEsquema(): Promise<void> {
  for (const tabla of TABLAS) {
    await MysqlClient.ejecutar(tabla);
  }
  Logger.info(`Esquema verificado (${TABLAS.length} tablas)`);
}
