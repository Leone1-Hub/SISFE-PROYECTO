const dosDigitos = (valor: number): string => String(valor).padStart(2, '0');

export function hoyIso(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${dosDigitos(hoy.getMonth() + 1)}-${dosDigitos(hoy.getDate())}`;
}

export function edadDesde(fechaIso: string | null | undefined): number | null {
  if (!fechaIso) {
    return null;
  }
  const nacimiento = new Date(`${fechaIso.substring(0, 10)}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) {
    return null;
  }
  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  if (hoy < new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate())) {
    edad--;
  }
  return edad >= 0 && edad < 120 ? edad : null;
}

export function formatoFecha(fechaIso: string | null | undefined): string {
  if (!fechaIso) {
    return '—';
  }
  const [anio, mes, dia] = fechaIso.substring(0, 10).split('-');
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : fechaIso;
}
