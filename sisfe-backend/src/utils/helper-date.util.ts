export namespace HelperDate {
  export function edad(fecha: string | null | undefined): number | null {
    if (!fecha) {
      return null;
    }
    const nacimiento = new Date(`${fecha.substring(0, 10)}T00:00:00`);
    const hoy = new Date();
    if (Number.isNaN(nacimiento.getTime()) || nacimiento > hoy) {
      return null;
    }
    let anios = hoy.getFullYear() - nacimiento.getFullYear();
    if (hoy < new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate())) {
      anios--;
    }
    return anios;
  }

  export function esFechaPasada(fecha: string): boolean {
    const valor = new Date(`${fecha}T00:00:00`);
    return !Number.isNaN(valor.getTime()) && valor < new Date();
  }

  export function formato(fecha: string | null | undefined): string {
    if (!fecha) {
      return '';
    }
    const [anio, mes, dia] = fecha.substring(0, 10).split('-');
    return `${dia}/${mes}/${anio}`;
  }

  export function hoyIso(): string {
    const hoy = new Date();
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
  }

  export function aIso(fecha: string | null | undefined): string | null {
    return fecha ? fecha.replace(' ', 'T') : null;
  }
}
