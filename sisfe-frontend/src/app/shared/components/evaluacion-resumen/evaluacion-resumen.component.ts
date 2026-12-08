import { Component, input, output } from '@angular/core';
import { Evaluacion } from '@shared/models/evaluacion.model';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { RiskBadgeComponent } from '../risk-badge/risk-badge.component';

@Component({
  selector: 'app-evaluacion-resumen',
  imports: [RiskBadgeComponent, IconComponent],
  templateUrl: './evaluacion-resumen.component.html',
  styleUrl: './evaluacion-resumen.component.scss',
})
export class EvaluacionResumenComponent {
  readonly evaluacion = input.required<Evaluacion>();
  readonly editable = input(false);
  readonly editar = output<number>();

  porcentaje(obtenido: number, maximo: number): number {
    return maximo ? Math.round((obtenido / maximo) * 100) : 0;
  }
}
