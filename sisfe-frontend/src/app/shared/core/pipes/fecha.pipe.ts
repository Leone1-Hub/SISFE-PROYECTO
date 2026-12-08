import { Pipe, PipeTransform } from '@angular/core';
import { formatoFecha } from '@shared/utils/fecha.utils';

@Pipe({ name: 'fecha' })
export class FechaPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    return formatoFecha(valor);
  }
}
