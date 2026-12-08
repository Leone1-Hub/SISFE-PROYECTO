import { HttpErrorResponse, HttpParams } from '@angular/common/http';
import { ApiError, Parametros } from '@shared/models/api.model';

export function construirParametros(parametros?: Parametros): HttpParams {
  let resultado = new HttpParams();
  Object.entries(parametros ?? {}).forEach(([clave, valor]) => {
    if (valor !== null && valor !== undefined && valor !== '') {
      resultado = resultado.set(clave, String(valor));
    }
  });
  return resultado;
}

export function extraerApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return { status: 0, mensaje: 'No se pudo conectar con el servidor. Verifique que el backend esté en ejecución.', errores: {} };
    }
    const cuerpo = error.error as Partial<ApiError> | null;
    return {
      status: error.status,
      mensaje: cuerpo?.mensaje ?? 'Ocurrió un error inesperado. Intente nuevamente.',
      errores: cuerpo?.errores ?? {},
    };
  }
  return { status: -1, mensaje: 'Ocurrió un error inesperado. Intente nuevamente.', errores: {} };
}
