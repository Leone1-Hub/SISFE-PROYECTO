import { FichaDAO } from '../dao/ficha.dao';
import { InstitucionDAO } from '../dao/institucion.dao';
import { UsuarioDAO, UsuarioRegistro } from '../dao/usuario.dao';
import { UsuarioRequest, UsuarioResponse } from '../interfaces/usuario.interface';
import { MENSAJES, ROL } from '../model/core/enum.model';
import { HelperConvert } from '../utils/helper-convert.util';
import { ReglaNegocioError, requerido } from '../utils/errors';
import { AuthService } from './auth.service';

export namespace UsuarioService {
  export async function listar(rol: ROL | null, texto: unknown): Promise<UsuarioResponse[]> {
    const usuarios = await UsuarioDAO.listar();
    return usuarios
      .filter((usuario) => !rol || usuario.rol === rol)
      .filter((usuario) => HelperConvert.contiene([usuario.nombreCompleto, usuario.dni, usuario.correo], texto))
      .map((usuario) => usuario.toResponse());
  }

  export async function obtener(id: number): Promise<UsuarioResponse> {
    return requerido(await UsuarioDAO.obtener(id), 'El usuario', id).toResponse();
  }

  export async function crear(request: UsuarioRequest): Promise<UsuarioResponse> {
    if (!HelperConvert.limpiar(request.clave)) {
      throw ReglaNegocioError.campo(MENSAJES.REVISE_DATOS, 'clave', 'La contraseña debe tener al menos 8 caracteres');
    }
    const datos = await preparar(request, null);
    const id = await UsuarioDAO.registrar(datos, await AuthService.cifrarClave(String(request.clave)));
    return obtener(id);
  }

  export async function actualizar(id: number, request: UsuarioRequest): Promise<UsuarioResponse> {
    requerido(await UsuarioDAO.obtener(id), 'El usuario', id);
    await UsuarioDAO.actualizar(id, await preparar(request, id));
    if (HelperConvert.limpiar(request.clave)) {
      await UsuarioDAO.actualizarClave(id, await AuthService.cifrarClave(String(request.clave)));
    }
    return obtener(id);
  }

  export async function cambiarEstado(id: number, activo: boolean, usuarioActualId: number): Promise<UsuarioResponse> {
    if (id === usuarioActualId && !activo) {
      throw new ReglaNegocioError('No puede desactivar su propia cuenta');
    }
    requerido(await UsuarioDAO.obtener(id), 'El usuario', id);
    await UsuarioDAO.cambiarEstado(id, activo);
    return obtener(id);
  }

  export async function eliminar(id: number, usuarioActualId: number): Promise<void> {
    if (id === usuarioActualId) {
      throw new ReglaNegocioError('No puede eliminar su propia cuenta');
    }
    requerido(await UsuarioDAO.obtener(id), 'El usuario', id);
    if (await FichaDAO.existePorProfesional(id)) {
      throw new ReglaNegocioError('El usuario tiene fichas registradas. Desactívelo para retirar su acceso sin perder el historial');
    }
    await UsuarioDAO.eliminar(id);
  }

  async function preparar(request: UsuarioRequest, id: number | null): Promise<UsuarioRegistro> {
    const dni = request.dni.trim();
    const correo = request.correo.trim().toLowerCase();
    const profesional = request.rol === ROL.Profesional;
    if (await UsuarioDAO.existeDni(dni, id)) {
      throw ReglaNegocioError.campo('El DNI ya está registrado', 'dni', 'Este DNI ya está registrado');
    }
    if (await UsuarioDAO.existeCorreo(correo, id)) {
      throw ReglaNegocioError.campo('El correo ya está registrado', 'correo', 'Este correo ya está registrado');
    }
    if (profesional && !HelperConvert.limpiar(request.especialidad)) {
      throw ReglaNegocioError.campo(MENSAJES.REVISE_DATOS, 'especialidad', 'Ingrese la especialidad');
    }
    const institucionId = profesional ? HelperConvert.numero(request.institucionId) : null;
    if (institucionId) {
      requerido(await InstitucionDAO.obtener(institucionId), 'La institución', institucionId);
    }
    return {
      nombres: HelperConvert.texto(request.nombres),
      apellidos: HelperConvert.texto(request.apellidos),
      dni,
      correo,
      rol: request.rol,
      fechaNacimiento: request.fechaNacimiento,
      telefono: request.telefono.trim(),
      especialidad: profesional ? HelperConvert.limpiar(request.especialidad) : null,
      colegiatura: profesional ? HelperConvert.limpiar(request.colegiatura) : null,
      institucionId,
    };
  }
}
