export namespace HelperConvert {
  export function letra(indice: number): string {
    return String.fromCharCode(65 + indice);
  }

  export function limpiar(valor: unknown): string | null {
    if (valor === null || valor === undefined) {
      return null;
    }
    const limpio = String(valor).trim().replace(/\s+/g, ' ');
    return limpio.length ? limpio : null;
  }

  export function texto(valor: unknown, porDefecto = ''): string {
    return limpiar(valor) ?? porDefecto;
  }

  export function minusculas(valor: unknown): string {
    return texto(valor).toLowerCase();
  }

  export function patronBusqueda(valor: unknown): string | null {
    const limpio = limpiar(valor);
    return limpio ? `%${limpio.toLowerCase()}%` : null;
  }

  export function contiene(campos: (string | null | undefined)[], criterio: unknown): boolean {
    const filtro = minusculas(criterio);
    return !filtro || campos.join(' ').toLowerCase().includes(filtro);
  }

  export function iniciales(nombres: string, apellidos: string): string {
    return `${nombres} ${apellidos}`
      .split(' ')
      .filter((parte) => parte && parte[0] === parte[0].toUpperCase() && /\p{L}/u.test(parte[0]))
      .slice(0, 2)
      .map((parte) => parte[0])
      .join('');
  }

  export function numero(valor: unknown): number | null {
    if (valor === null || valor === undefined || valor === '') {
      return null;
    }
    const convertido = Number(valor);
    return Number.isFinite(convertido) ? convertido : null;
  }

  export function porcentaje(obtenido: number, maximo: number): number {
    return maximo === 0 ? 0 : Math.round((obtenido * 100) / maximo);
  }
}
