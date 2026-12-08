const marca = (): string => new Date().toISOString();

export const Logger = {
  info(mensaje: string): void {
    console.log(`[${marca()}] INFO  ${mensaje}`);
  },
  advertencia(mensaje: string): void {
    console.warn(`[${marca()}] WARN  ${mensaje}`);
  },
  error(mensaje: string, error?: unknown): void {
    console.error(`[${marca()}] ERROR ${mensaje}`, error ?? '');
  },
};
