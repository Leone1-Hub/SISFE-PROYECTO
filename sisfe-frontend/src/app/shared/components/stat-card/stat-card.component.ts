import { Component, input } from '@angular/core';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { NombreIcono } from '@shared/widgets/icon/iconos';

export type TonoStat = 'primario' | 'exito' | 'aviso' | 'naranja' | 'peligro' | 'neutro' | 'bajo' | 'moderado' | 'severo' | 'critico';

@Component({
  selector: 'app-stat-card',
  imports: [IconComponent],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss',
  host: { '[class]': '"tono-" + tono()' },
})
export class StatCardComponent {
  readonly titulo = input.required<string>();
  readonly valor = input.required<string | number>();
  readonly icono = input<NombreIcono>('grafico');
  readonly tono = input<TonoStat>('primario');
  readonly detalle = input('');
}
