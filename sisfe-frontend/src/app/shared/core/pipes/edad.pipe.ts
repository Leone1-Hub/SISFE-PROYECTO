import { Pipe, PipeTransform } from '@angular/core';
import { edadDesde } from '@shared/utils/fecha.utils';

@Pipe({ name: 'edad' })
export class EdadPipe implements PipeTransform {
  transform(fechaNacimiento: string | null | undefined): string {
    const edad = edadDesde(fechaNacimiento);
    return edad === null ? '' : `${edad} años`;
  }
}
