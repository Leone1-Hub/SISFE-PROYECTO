export enum ROL {
  Administrador = 'ADMINISTRADOR',
  Profesional = 'PROFESIONAL',
}

export enum ESTADO_FICHA {
  Pendiente = 'PENDIENTE',
  Completa = 'COMPLETA',
}

export enum NIVEL_RIESGO {
  Bajo = 'BAJO',
  Moderado = 'MODERADO',
  Severo = 'SEVERO',
  Critico = 'CRITICO',
}

export const NIVEL_ETIQUETA: Record<NIVEL_RIESGO, string> = {
  [NIVEL_RIESGO.Bajo]: 'Bajo',
  [NIVEL_RIESGO.Moderado]: 'Moderado',
  [NIVEL_RIESGO.Severo]: 'Severo',
  [NIVEL_RIESGO.Critico]: 'Crítico',
};

export enum HTTP_STATUS {
  Ok = 200,
  Creado = 201,
  SinContenido = 204,
  SolicitudIncorrecta = 400,
  NoAutorizado = 401,
  Prohibido = 403,
  NoEncontrado = 404,
  Conflicto = 409,
  ErrorInterno = 500,
}

export const MENSAJES = {
  DNI: 'El DNI debe tener 8 dígitos',
  TELEFONO: 'El teléfono debe tener 9 dígitos',
  CORREO: 'El correo no es válido',
  OBLIGATORIO: 'Este campo es obligatorio',
  REVISE_DATOS: 'Revise los datos ingresados',
} as const;
