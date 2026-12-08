import MysqlClient from '../databases/mysql';
import { DimensionDAO } from '../dao/dimension.dao';
import { FichaDAO, FichaRegistro } from '../dao/ficha.dao';
import { InstitucionDAO } from '../dao/institucion.dao';
import { UsuarioToken } from '../interfaces/core.interface';
import { FichaDetalleResponse, FichaRequest, FichaResumenResponse } from '../interfaces/ficha.interface';
import { ESTADO_FICHA, NIVEL_RIESGO, ROL } from '../model/core/enum.model';
import { EstudianteModel, FichaModel } from '../model/ficha/ficha.model';
import { IntegranteModel } from '../model/ficha/integrante.model';
import { HelperConvert } from '../utils/helper-convert.util';
import { HelperDate } from '../utils/helper-date.util';
import { ProhibidoError, ReglaNegocioError, requerido } from '../utils/errors';
import { EvaluacionService } from './evaluacion.service';
import { ReporteService } from './reporte.service';

const FILTRO_PENDIENTE = 'PENDIENTE';

export namespace FichaService {
  export async function listar(usuario: UsuarioToken, filtro: unknown, texto: unknown): Promise<FichaResumenResponse[]> {
    const criterio = HelperConvert.texto(filtro).toUpperCase();
    const nivel = Object.values(NIVEL_RIESGO).find((valor) => valor === criterio) ?? null;
    const fichas = await FichaDAO.buscar({
      profesionalId: usuario.rol === ROL.Administrador ? null : usuario.id,
      estado: criterio === FILTRO_PENDIENTE ? ESTADO_FICHA.Pendiente : null,
      nivel,
      texto: HelperConvert.patronBusqueda(texto),
    });
    return fichas.map((ficha) => ficha.toResumen());
  }

  export async function obtener(id: number, usuario: UsuarioToken): Promise<FichaDetalleResponse> {
    const ficha = requerido(await FichaDAO.obtener(id), 'La ficha', id);
    if (usuario.rol !== ROL.Administrador) {
      verificarPropietario(ficha, usuario);
    }
    return detalle(ficha);
  }

  export async function crear(request: FichaRequest, usuario: UsuarioToken): Promise<FichaDetalleResponse> {
    return guardar(null, request, usuario);
  }

  export async function actualizar(id: number, request: FichaRequest, usuario: UsuarioToken): Promise<FichaDetalleResponse> {
    const ficha = requerido(await FichaDAO.obtener(id), 'La ficha', id);
    verificarPropietario(ficha, usuario);
    if (ficha.completa) {
      throw new ReglaNegocioError('La ficha ya fue finalizada y no puede modificarse');
    }
    return guardar(id, request, usuario);
  }

  export async function eliminar(id: number, usuario: UsuarioToken): Promise<void> {
    const ficha = requerido(await FichaDAO.obtener(id), 'La ficha', id);
    verificarPropietario(ficha, usuario);
    if (ficha.completa) {
      throw new ReglaNegocioError('Solo se pueden descartar fichas en borrador');
    }
    await FichaDAO.eliminar(id);
  }

  export async function exportarExcel(usuario: UsuarioToken, filtro: unknown, texto: unknown): Promise<Buffer> {
    return ReporteService.fichasExcel(await listar(usuario, filtro, texto));
  }

  async function guardar(id: number | null, request: FichaRequest, usuario: UsuarioToken): Promise<FichaDetalleResponse> {
    const dimensiones = await DimensionDAO.listar();
    const estudiante = new EstudianteModel(request.estudiante ?? {});
    const institucionId = HelperConvert.numero(request.institucionId);
    if (institucionId) {
      requerido(await InstitucionDAO.obtener(institucionId), 'La institución', institucionId);
    }
    const integrantes = (request.integrantes ?? []).map((integrante) => IntegranteModel.desdeRequest(integrante));
    const respuestas = EvaluacionService.construirRespuestas(request.respuestas, dimensiones);
    const registro: FichaRegistro = {
      estudiante,
      institucionId,
      profesionalId: usuario.id,
      estado: ESTADO_FICHA.Pendiente,
      pasoActual: Number(request.pasoActual ?? 0),
      puntajeTotal: null,
      puntajeMaximo: null,
      nivelRiesgo: null,
      finalizada: false,
    };
    if (request.finalizar) {
      validarParaFinalizar(registro, integrantes.length, respuestas.length, EvaluacionService.totalPreguntas(dimensiones));
      const evaluacion = await EvaluacionService.calcular(request.respuestas, dimensiones);
      Object.assign(registro, {
        estado: ESTADO_FICHA.Completa,
        pasoActual: 0,
        puntajeTotal: evaluacion.puntajeTotal,
        puntajeMaximo: evaluacion.puntajeMaximo,
        nivelRiesgo: evaluacion.nivel,
        finalizada: true,
      });
    }
    const fichaId = await MysqlClient.transaccion(async (conexion) => {
      const nuevoId = id ?? (await FichaDAO.registrar(registro, conexion));
      if (id) {
        await FichaDAO.actualizar(id, registro, conexion);
      }
      await FichaDAO.reemplazarIntegrantes(nuevoId, integrantes, conexion);
      await FichaDAO.reemplazarRespuestas(nuevoId, respuestas, conexion);
      return nuevoId;
    });
    return detalle(requerido(await FichaDAO.obtener(fichaId), 'La ficha', fichaId));
  }

  function validarParaFinalizar(registro: FichaRegistro, integrantes: number, respondidas: number, totalPreguntas: number): void {
    const { estudiante } = registro;
    const errores: Record<string, string> = {};
    if (!estudiante.nombres) errores['nombres'] = 'Ingrese los nombres';
    if (!estudiante.apellidos) errores['apellidos'] = 'Ingrese los apellidos';
    if (!estudiante.dni) errores['dni'] = 'El DNI debe tener 8 dígitos';
    if (HelperDate.edad(estudiante.fechaNacimiento) === null) errores['fechaNacimiento'] = 'Seleccione una fecha válida';
    if (!registro.institucionId) errores['institucionId'] = 'Seleccione la institución educativa';
    if (!integrantes) errores['integrantes'] = 'Agregue al menos un integrante familiar';
    if (respondidas < totalPreguntas) errores['respuestas'] = 'Responda todas las preguntas antes de finalizar';
    if (Object.keys(errores).length) {
      throw new ReglaNegocioError('La ficha tiene datos incompletos', errores);
    }
  }

  async function detalle(ficha: FichaModel): Promise<FichaDetalleResponse> {
    const [integrantes, respuestas] = await Promise.all([FichaDAO.integrantes(ficha.id), FichaDAO.respuestas(ficha.id)]);
    return ficha.toDetalle(integrantes, respuestas, await EvaluacionService.evaluacionRegistrada(ficha, respuestas));
  }

  function verificarPropietario(ficha: FichaModel, usuario: UsuarioToken): void {
    if (ficha.profesionalId !== usuario.id) {
      throw new ProhibidoError('La ficha pertenece a otro profesional');
    }
  }
}
