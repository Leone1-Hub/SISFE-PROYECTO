export function normalizar(valor: string | null | undefined): string {
  return (valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function filtrarPorTexto<T>(lista: T[], texto: string, campos: (item: T) => (string | null | undefined)[]): T[] {
  const criterio = normalizar(texto);
  if (!criterio) {
    return lista;
  }
  return lista.filter((item) => campos(item).some((campo) => normalizar(campo).includes(criterio)));
}

export function contarPor<T>(lista: T[], condicion: (item: T) => boolean): number {
  return lista.reduce((total, item) => (condicion(item) ? total + 1 : total), 0);
}

export function letra(indice: number): string {
  return String.fromCharCode(65 + indice);
}
