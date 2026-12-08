export interface ApiError {
  status: number;
  mensaje: string;
  errores: Record<string, string>;
}

export type Parametros = Record<string, string | number | boolean | null | undefined>;
