import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UsuarioDAO } from '../dao/usuario.dao';
import { UsuarioToken } from '../interfaces/core.interface';
import { LoginRequest, LoginResponse, SesionResponse } from '../interfaces/usuario.interface';
import { HTTP_STATUS } from '../model/core/enum.model';
import { UsuarioModel } from '../model/usuario.model';
import { Config } from '../utils/config.util';
import { AppError, requerido } from '../utils/errors';

export namespace AuthService {
  export async function login(request: LoginRequest): Promise<LoginResponse> {
    const usuario = await UsuarioDAO.obtenerPorCorreo(request.correo.trim());
    const valido = usuario ? await bcrypt.compare(request.clave, usuario.clave) : false;
    if (!usuario || !valido) {
      throw new AppError(HTTP_STATUS.NoAutorizado, 'Usuario o contraseña incorrectos');
    }
    if (!usuario.activo) {
      throw new AppError(HTTP_STATUS.Prohibido, 'Su cuenta está desactivada. Comuníquese con el administrador');
    }
    return {
      token: generarToken(usuario),
      expiraEn: Config.jwtExpiracionMs,
      usuario: usuario.toSesion(),
    };
  }

  export async function perfil(id: number): Promise<SesionResponse> {
    return requerido(await UsuarioDAO.obtener(id), 'El usuario', id).toSesion();
  }

  export function verificarToken(token: string): UsuarioToken | null {
    try {
      const datos = jwt.verify(token, Config.jwtSecreto) as jwt.JwtPayload;
      return { id: Number(datos['id']), correo: String(datos.sub), rol: datos['rol'] };
    } catch {
      return null;
    }
  }

  export function cifrarClave(clave: string): Promise<string> {
    return bcrypt.hash(clave, 10);
  }

  function generarToken(usuario: UsuarioModel): string {
    return jwt.sign({ id: usuario.id, rol: usuario.rol }, Config.jwtSecreto, {
      subject: usuario.correo,
      expiresIn: Math.floor(Config.jwtExpiracionMs / 1000),
    });
  }
}
