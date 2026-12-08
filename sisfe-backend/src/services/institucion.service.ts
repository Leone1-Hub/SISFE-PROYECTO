import { FichaDAO } from '../dao/ficha.dao';
import { InstitucionDAO } from '../dao/institucion.dao';
import { UsuarioDAO } from '../dao/usuario.dao';
import { InstitucionRequest, InstitucionResponse } from '../interfaces/institucion.interface';
import { HelperConvert } from '../utils/helper-convert.util';
import { ReglaNegocioError, requerido } from '../utils/errors';

export namespace InstitucionService {
  export async function listar(texto: unknown): Promise<InstitucionResponse[]> {
    const instituciones = await InstitucionDAO.listar();
    return instituciones
      .filter((institucion) => HelperConvert.contiene([institucion.codigoModular, institucion.nombre], texto))
      .map((institucion) => institucion.toResponse());
  }

  export async function obtener(id: number): Promise<InstitucionResponse> {
    return requerido(await InstitucionDAO.obtener(id), 'La institución', id).toResponse();
  }

  export async function crear(request: InstitucionRequest): Promise<InstitucionResponse> {
    const datos = normalizar(request);
    await validarCodigo(datos.codigoModular, null);
    return obtener(await InstitucionDAO.registrar(datos));
  }

  export async function actualizar(id: number, request: InstitucionRequest): Promise<InstitucionResponse> {
    requerido(await InstitucionDAO.obtener(id), 'La institución', id);
    const datos = normalizar(request);
    await validarCodigo(datos.codigoModular, id);
    await InstitucionDAO.actualizar(id, datos);
    return obtener(id);
  }

  export async function eliminar(id: number): Promise<void> {
    requerido(await InstitucionDAO.obtener(id), 'La institución', id);
    if ((await UsuarioDAO.existePorInstitucion(id)) || (await FichaDAO.existePorInstitucion(id))) {
      throw new ReglaNegocioError('La institución tiene usuarios o fichas asociadas y no puede eliminarse');
    }
    await InstitucionDAO.eliminar(id);
  }

  export async function existeCodigo(codigo: unknown, excluirId: number | null): Promise<boolean> {
    return InstitucionDAO.existeCodigo(HelperConvert.texto(codigo), excluirId);
  }

  async function validarCodigo(codigo: string, id: number | null): Promise<void> {
    if (await existeCodigo(codigo, id)) {
      throw ReglaNegocioError.campo(`El código modular ${codigo} ya está registrado`, 'codigoModular', 'Este código ya está en uso');
    }
  }

  function normalizar(request: InstitucionRequest): InstitucionRequest {
    return {
      codigoModular: HelperConvert.texto(request.codigoModular).toUpperCase(),
      nombre: HelperConvert.texto(request.nombre),
      direccion: HelperConvert.texto(request.direccion),
      telefono: HelperConvert.texto(request.telefono),
      contacto: HelperConvert.texto(request.contacto),
      correo: HelperConvert.minusculas(request.correo),
    };
  }
}
