import { Component, input } from '@angular/core';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { NombreIcono } from '@shared/widgets/icon/iconos';

@Component({
  selector: 'app-empty-state',
  imports: [IconComponent],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
  readonly icono = input<NombreIcono>('buscar');
  readonly titulo = input('Sin resultados');
  readonly mensaje = input('');
}
