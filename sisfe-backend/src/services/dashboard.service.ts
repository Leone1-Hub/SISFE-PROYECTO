import { BaseDAO } from '../dao/base.dao';
import { DimensionDAO } from '../dao/dimension.dao';
import { PreguntaDAO } from '../dao/pregunta.dao';
import { UsuarioDAO } from '../dao/usuario.dao';
import { UsuarioToken } from '../interfaces/core.interface';
import { ConteoNivelResponse, DashboardResponse } from '../interfaces/evaluacion.interface';
import { FichaResumenResponse } from '../interfaces/ficha.interface';
import { ESTADO_FICHA, NIVEL_ETIQUETA, NIVEL_RIESGO, ROL } from '../model/core/enum.model';
import { HelperConvert } from '../utils/helper-convert.util';
import { EvaluacionService } from './evaluacion.service';
import { FichaService } from './ficha.service';

const LIMITE_RECIENTES = 5;
const NIVELES_GRAVES = [NIVEL_RIESGO.Severo, NIVEL_RIESGO.Critico];

export namespace DashboardService {
  export async function resumen(usuario: UsuarioToken): Promise<DashboardResponse> {
    const fichas = await FichaService.listar(usuario, null, null);
    const completas = fichas.filter((ficha) => ficha.estado === ESTADO_FICHA.Completa);
    const puntajes = completas.map((ficha) => ficha.puntajeTotal ?? 0);
    const [porNivel, administradores, profesionales, instituciones, dimensiones, preguntas] = await Promise.all([
      conteoPorNivel(completas),
      UsuarioDAO.contarPorRol(ROL.Administrador),
      UsuarioDAO.contarPorRol(ROL.Profesional),
      BaseDAO.contar('instituciones'),
      DimensionDAO.contar(),
      PreguntaDAO.contar(),
    ]);
    return {
      totalFichas: fichas.length,
      completas: completas.length,
      pendientes: fichas.length - completas.length,
      casosGraves: completas.filter((ficha) => ficha.nivelRiesgo && NIVELES_GRAVES.includes(ficha.nivelRiesgo)).length,
      puntajeMaximo: puntajes.length ? Math.max(...puntajes) : 0,
      puntajeMinimo: puntajes.length ? Math.min(...puntajes) : 0,
      puntajePromedio: puntajes.length ? Math.round((puntajes.reduce((a, b) => a + b, 0) / puntajes.length) * 10) / 10 : 0,
      porNivel,
      totalAdministradores: administradores,
      totalProfesionales: profesionales,
      totalInstituciones: instituciones,
      totalDimensiones: dimensiones,
      totalPreguntas: preguntas,
      recientes: fichas.slice(0, LIMITE_RECIENTES),
    };
  }

  async function conteoPorNivel(completas: FichaResumenResponse[]): Promise<ConteoNivelResponse[]> {
    const rangos = await EvaluacionService.listarRangos();
    const total = Math.max(completas.length, 1);
    return rangos.map(({ nivel }) => {
      const cantidad = completas.filter((ficha) => ficha.nivelRiesgo === nivel).length;
      return { nivel, etiqueta: NIVEL_ETIQUETA[nivel], total: cantidad, porcentaje: HelperConvert.porcentaje(cantidad, total) };
    });
  }
}
