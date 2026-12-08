import ExcelJS from 'exceljs';
import { FichaResumenResponse } from '../interfaces/ficha.interface';
import { ESTADO_FICHA } from '../model/core/enum.model';
import { HelperDate } from '../utils/helper-date.util';

const COLUMNAS: Partial<ExcelJS.Column>[] = [
  { header: 'N.º', key: 'id', width: 8 },
  { header: 'Fecha', key: 'fecha', width: 13 },
  { header: 'Estudiante', key: 'estudiante', width: 32 },
  { header: 'DNI', key: 'dni', width: 12 },
  { header: 'Institución', key: 'institucion', width: 36 },
  { header: 'Profesional', key: 'profesional', width: 28 },
  { header: 'Estado', key: 'estado', width: 12 },
  { header: 'Puntaje', key: 'puntaje', width: 10 },
  { header: 'Puntaje máximo', key: 'maximo', width: 15 },
  { header: 'Nivel de riesgo', key: 'nivel', width: 18 },
];

const BORDE: Partial<ExcelJS.Borders> = {
  top: { style: 'thin' },
  left: { style: 'thin' },
  bottom: { style: 'thin' },
  right: { style: 'thin' },
};

export namespace ReporteService {
  export async function fichasExcel(fichas: FichaResumenResponse[]): Promise<Buffer> {
    const libro = new ExcelJS.Workbook();
    libro.creator = 'SISFE';
    const hoja = libro.addWorksheet('Fichas', { views: [{ state: 'frozen', ySplit: 4 }] });

    hoja.mergeCells(1, 1, 1, COLUMNAS.length);
    hoja.getCell('A1').value = 'SISFE - Historial de fichas de evaluación de riesgo social';
    hoja.getCell('A1').font = { bold: true, size: 14 };
    hoja.getCell('A2').value = `Generado el ${HelperDate.formato(HelperDate.hoyIso())}`;

    hoja.columns = COLUMNAS.map(({ key, width }) => ({ key, width }));
    const encabezado = hoja.getRow(4);
    COLUMNAS.forEach((columna, indice) => {
      const celda = encabezado.getCell(indice + 1);
      celda.value = columna.header as string;
      celda.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
      celda.alignment = { horizontal: 'center' };
      celda.border = BORDE;
    });

    fichas.forEach((ficha, indice) => {
      const fila = hoja.getRow(5 + indice);
      fila.values = {
        id: ficha.id,
        fecha: HelperDate.formato(ficha.fechaFinalizacion ?? ficha.fechaRegistro),
        estudiante: ficha.estudiante,
        dni: ficha.dni ?? '—',
        institucion: ficha.institucion ?? '—',
        profesional: ficha.profesional,
        estado: ficha.estado === ESTADO_FICHA.Completa ? 'Completa' : 'Pendiente',
        puntaje: ficha.puntajeTotal ?? '',
        maximo: ficha.puntajeMaximo ?? '',
        nivel: ficha.nivelEtiqueta ? `Riesgo ${ficha.nivelEtiqueta.toLowerCase()}` : 'Pendiente',
      };
      fila.eachCell({ includeEmpty: true }, (celda) => (celda.border = BORDE));
    });

    return Buffer.from(await libro.xlsx.writeBuffer());
  }
}
